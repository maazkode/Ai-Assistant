import React, { useState, useRef, useEffect } from 'react';
import { handleError, showSuccessModal } from '../utils/errorHandler';
import {
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  StatusBar,
  TextInput,
  Keyboard,
  Alert,
  Clipboard,
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import {
  InputBar,
  RewriteHeader,
  RewriteEmptyState,
  RewriteMessage,
  MessageBubble,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import type { RewriteScreenProps } from '../navigation/types';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import { useAds } from '../context/AdContext';
import { ROUTES } from '../navigation/routes';
import type { Message } from '../types/chat';
import { ToneOption } from '../components/rewrite/RewriteEmptyState';

const RewriteScreen: React.FC<RewriteScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const existingConversationId = (route.params as any)?.conversationId;
  const { initialPrompt } = route.params || {};
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const [selectedTone, setSelectedTone] = useState<ToneOption>('professional');
  const inputRef = useRef<TextInput>(null);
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
        } else if (initialPrompt) {
          setInputText(initialPrompt);
        }
      } catch (error) {
        handleError(error);
      }
    };
    initialize();
  }, []);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (messages.length > 0 && scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const loadConversation = async (convId: string) => {
    try {
      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
      setMessages(messagesWithDate);
      setConversationId(convId);

      // Restore tone if present in metadata
      const metadataMsg = storedMessages.find((m: any) => m.selectedTone);
      if (metadataMsg && (metadataMsg as any).selectedTone) {
        setSelectedTone((metadataMsg as any).selectedTone);
      }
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
      // Create conversation if it doesn't exist
      let currentConversationId = conversationId;
      if (!currentConversationId) {
        const title = 'Rewrite: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
        currentConversationId = await chatStorageService.createConversation('rewrite', title, messageText);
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


      // Save user message to storage
      await chatStorageService.saveMessage(currentConversationId, messageText, true, undefined, { selectedTone });

      setIsLoading(true);

      const aiMessageId = (Date.now() + 1).toString();

      const response = await firebaseService.rewriteParagraphStream(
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
                // Initial type will be updated below once full response is received
              }];
            }
          });
        }
      );

      // Final update to ensure correct rewriteType
      setMessages((prev: Message[]) => {
        const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);
        if (aiMessageIndex !== -1) {
          const updated = [...prev];
          updated[aiMessageIndex] = {
            ...updated[aiMessageIndex],
            text: response.message,
            rewriteType: response.type,
          };
          return updated;
        }
        return prev;
      });

      // Save AI message to storage
      await chatStorageService.saveMessage(
        currentConversationId, 
        response.message, 
        false, 
        undefined, 
        { rewriteType: response.type }
      );
    } catch (error) {
      handleError(error, { onRetry: () => handleSend() });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoicePress = async () => {
    if (!isListening) {
      resetText();
      setInputText('');
    }
    await toggleListening(isFocused, route.name);
  };

  const handleCopyToClipboard = async (text: string) => {
    try {
      await Clipboard.setString(text);
      showSuccessModal('Copied!', 'Text copied to clipboard');
    } catch (error) {
      console.log('Error copying to clipboard:', error);
      handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });
    }
  };

  const handleToneChange = (tone: ToneOption) => {
    setSelectedTone(tone);
  };

  const hasUserMessages = messages.some(msg => msg.isUser);

  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />

      <RewriteHeader onBack={() => navigation.goBack()} />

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
            !hasUserMessages && styles.emptyMessagesContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!hasUserMessages ? (
            <RewriteEmptyState
              selectedTone={selectedTone}
              onToneChange={handleToneChange}
            />
          ) : (
            <>
              {messages.map((message: Message) => (
                <RewriteMessage
                  key={message.id}
                  message={message}
                  onCopy={handleCopyToClipboard}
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
            inputRef={inputRef}
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            placeholder="Type or paste text here..."
            isLoading={isLoading}
            isListening={isListening}
            onVoicePress={handleVoicePress}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  messagesContent: {
    flexGrow: 1,
  },
  emptyMessagesContent: {
    flexGrow: 1,
  },
});

export default RewriteScreen;
