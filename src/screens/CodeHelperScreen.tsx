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
import { useAds } from '../context/AdContext';
import {
  InputBar,
  MessageBubble,
  CodeHelperHeader,
  CodeHelperEmptyState,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import { spacing } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import type { Message } from '../types/chat';
import type { CodeHelperScreenProps } from '../navigation/types';

const CodeHelperScreen: React.FC<CodeHelperScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const { initialPrompt } = route.params || {};
  const existingConversationId = (route.params as any)?.conversationId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const [selectedCategory, setSelectedCategory] = useState('Generate');
  const isFocused = useIsFocused();
  const scrollViewRef = useRef<ScrollView>(null);
  const {
    isLimitReached,
    showLimitAlert,
    isLimitModalVisible,
    setLimitModalVisible,
    handleNewChat,
    useCredit,
    incrementInputCount,
    inputCount,
    isPaidUser,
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

  useEffect(() => {
    const initialize = async () => {
      try {
        await chatStorageService.init();
        if (existingConversationId) {
          await loadConversation(existingConversationId);
        } else if (initialPrompt) {
          setInputText(initialPrompt);
        }
      } catch (error) {
        handleError(error);
      }
    };
    initialize();
  }, [existingConversationId]);

  const loadConversation = async (convId: string) => {
    try {
      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
      // Restore category if present in metadata of any message
      const metadataMsg = storedMessages.find((msg: any) => msg.metadata?.selectedCategory);
      if (metadataMsg && (metadataMsg as any).metadata?.selectedCategory) {
        setSelectedCategory((metadataMsg as any).metadata.selectedCategory);
      }

      setMessages(messagesWithDate);
      setConversationId(convId);
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    // Initial scroll fix
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [messages, isLoading]);

  // Reset chat when category changes
  const prevCategoryRef = useRef<string>(selectedCategory);
  useEffect(() => {
    if (prevCategoryRef.current !== selectedCategory) {
      setMessages([]);
      setConversationId(null);
      setInputText('');
      setIsLoading(false);
      prevCategoryRef.current = selectedCategory;
    }
  }, [selectedCategory]);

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
        const title = 'Code: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
        currentConversationId = await chatStorageService.createConversation('code', title, messageText);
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

      // Increment ad input counter
      // Increment ad input counter - ONLY FOR FREE USERS
      if (!isPaidUser) {
        incrementInputCount();
      }


      await chatStorageService.saveMessage(currentConversationId, messageText, true);

      setIsLoading(true);

      const aiMessageId = (Date.now() + 1).toString();

      const response = await firebaseService.sendCodeHelperMessageStream(
        messageText,
        messages,
        selectedCategory,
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

      await chatStorageService.saveMessage(currentConversationId, response, false, undefined, { selectedCategory });
    } catch (error) {
      handleError(error, { onRetry: () => handleSend() });
    } finally {
      setIsLoading(false);
    }
  };

  const showChatUI = messages.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={themeColors.background.primary}
      />

      <CodeHelperHeader
        onBack={() => navigation.goBack()}
        onFavorite={() => console.log('Favorite pressed')}
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        // behavior={getKeyboardBehavior()}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[
            showChatUI && styles.chatContent,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!showChatUI ? (
            <CodeHelperEmptyState
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onPromptPress={setInputText}
              onSampleCode={(code, prompt) => setInputText(`${prompt}\n\n${code}`)}
            />
          ) : (
            <>
              {messages.map((message: Message) => (
                <MessageBubble
                  key={message.id}
                  message={message.text}
                  isUser={message.isUser}
                  userBubbleColor={message.isUser ? (isDark ? themeColors.primary : "#8B5CF6") : undefined}
                  userAvatarColor={message.isUser ? (isDark ? themeColors.primary : "#8B5CF6") : undefined}
                  aiBubbleColor={!message.isUser ? themeColors.background.secondary : undefined}
                  bubbleStyle={!message.isUser ? styles.aiBubbleOverride : undefined}
                  timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                />
              ))}
              {isLoading && (
                <MessageBubble
                  isUser={false}
                  message=""
                  isLoading={true}
                />
              )}

            </>
          )}
        </ScrollView>

        {userCredits <= 0 && !isPaidUser ? (
          <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
        ) : (
          <InputBar
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            placeholder="Ask for code help..."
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
  scrollView: {
    flex: 1,
  },

  chatContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexGrow: 1,
  },
  aiBubbleOverride: {
    borderWidth: 1,
    borderColor: themeColors.border.light,
    width: '100%',
  },
});

export default CodeHelperScreen;
