import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  StatusBar,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import {
  InputBar,
  MessageBubble,
  BrainstormHeader,
  BrainstormEmptyState,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { spacing } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import type { BrainstormScreenProps } from '../navigation/types';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import { useAds } from '../context/AdContext';
import { ROUTES } from '../navigation/routes';
import type { Message } from '../types/chat';

const BrainstormScreen: React.FC<BrainstormScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const existingConversationId = (route.params as any)?.conversationId;
  const initialPrompt = (route.params as any)?.initialPrompt;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const isFocused = useIsFocused();
  const scrollViewRef = useRef<ScrollView>(null);
  const {
    isLimitReached,
    showLimitAlert,
    isLimitModalVisible,
    setLimitModalVisible,
    handleNewChat,
    isPaidUser,
    useCredit,
    incrementInputCount,
    inputCount,
    MAX_USER_PROMPTS,
    hasReachedDailyAdLimit,
    userCredits,
    adsWatchedToday,
    maxAdsPerDay,
  } = useChatLimit();

  const { setShowRewarded } = useAds();

  const {
    text: voiceText,
    isListening,
    toggleListening,
    resetText
  } = useGlobalVoiceToText();

  // Sync voice text to input
  useEffect(() => {
    if (isListening && voiceText) {
      setInputText(voiceText);
    }
  }, [voiceText, isListening]);

  // Stop listening when leaving the screen
  useFocusEffect(
    React.useCallback(() => {
      return () => { };
    }, [])
  );

  // Initialize storage and load existing conversation if provided
  useEffect(() => {
    const initialize = async () => {
      try {
        await chatStorageService.init();
        if (existingConversationId) {
          await loadConversation(existingConversationId);
        }
      } catch (error) {
        handleError(error);
      }
    };
    initialize();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isLoading]);

  const loadConversation = async (convId: string) => {
    try {
      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
      setMessages(messagesWithDate);
      setConversationId(convId);
    } catch (error) {
      handleError(error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    if (isLimitReached(messages)) {
      showLimitAlert();
      setInputText('');
      return;
    }

    const messageText = inputText.trim();

    try {
      let currentConversationId = conversationId;
      if (!currentConversationId) {
        const title = 'Brainstorm: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
        currentConversationId = await chatStorageService.createConversation('brainstorm', title, messageText);
        setConversationId(currentConversationId);
      }

      Keyboard.dismiss();

      const timestamp = Date.now();
      const userMessage: Message = {
        id: timestamp.toString(),
        text: messageText,
        isUser: true,
        timestamp: new Date(timestamp),
      };

      setMessages((prev: Message[]) => [...prev, userMessage]);
      setInputText('');

      // Deduct 1 credit before proceeding
      const creditDeducted = await useCredit();
      if (!creditDeducted) {
        showLimitAlert();
        return;
      }

      // Increment ad input counter - ONLY FOR FREE USERS
      if (!isPaidUser) {
        incrementInputCount();
      }

      await chatStorageService.saveMessage(currentConversationId, messageText, true);

      setIsLoading(true);

      const aiMessageId = (Date.now() + 1).toString();

      const response = await firebaseService.sendBrainstormMessageStream(
        messageText,
        messages,
        (currentText) => {
          setMessages((prev: Message[]) => {
            const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);

            if (aiMessageIndex !== -1) {
              const updated = [...prev];
              updated[aiMessageIndex] = {
                ...updated[aiMessageIndex],
                text: currentText,
              };
              return updated;
            } else {
              return [...prev, {
                id: aiMessageId,
                text: currentText,
                isUser: false,
                timestamp: new Date(),
              }];
            }
          });
        }
      );

      await chatStorageService.saveMessage(currentConversationId, response, false);
    } catch (error) {
      handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={themeColors.background.primary}
      />

      <BrainstormHeader onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        // behavior={getKeyboardBehavior()}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={[
            styles.messagesContent,
            messages.length === 0 && styles.emptyMessagesContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <BrainstormEmptyState onSuggestionPress={(s) => setInputText(s)} />
          ) : (
            messages.map((message: Message) => (
              <MessageBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
                userBubbleColor={message.isUser ? (isDark ? themeColors.primary : "#E8E3F3") : undefined}
                aiBubbleColor={!message.isUser ? (isDark ? themeColors.background.secondary : "#FFF9E6") : undefined}
                userTextColor={message.isUser ? (isDark ? themeColors.white : themeColors.text.primary) : undefined}
                aiTextColor={!message.isUser ? themeColors.text.primary : undefined}
                timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              />
            ))
          )}
          {isLoading && (
            <MessageBubble
              isUser={false}
              message=""
              isLoading={true}
            />
          )}

        </ScrollView>

        {userCredits <= 0 && !isPaidUser ? (
          <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
        ) : (
          <InputBar
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            placeholder="Type an idea seed..."
            isLoading={isLoading}
            isListening={isListening}
            onVoicePress={async () => {
              if (!isListening) {
                resetText();
                setInputText('');
              }
              await toggleListening(isFocused, route.name);
            }}
          />
        )}
      </KeyboardAvoidingView>

      <ChatLimitModal
        isVisible={isLimitModalVisible}
        onClose={() => setLimitModalVisible(false)}
        onNewChat={() => handleNewChat(route.name)}
        onWatchAd={() => setShowRewarded(true)}
        onSubscribe={() => navigation.navigate(ROUTES.CREDITS as any)}
        hasReachedDailyAdLimit={hasReachedDailyAdLimit}
        adsWatchedToday={adsWatchedToday}
        maxAdsPerDay={maxAdsPerDay}
        canWatchAd={userCredits <= 0 && !hasReachedDailyAdLimit}
        showUpgrade={true}
      />

    </SafeAreaView>
  );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  keyboardAvoid: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  emptyMessagesContent: {
    justifyContent: 'center',
  },
});

export default BrainstormScreen;
