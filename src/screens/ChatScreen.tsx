import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  Alert,
  StatusBar,
  TouchableOpacity,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import {
  MessageBubble,
  MessageActions,
  InputBar,
  ChatHeader,
  ChatEmptyState,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { spacing, typography } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { isTablet } from '../utils/responsive';
import { useOrientation, useChatLimit } from '../hooks';
import { useSettings } from '../context/SettingsContext';
import { useAds } from '../context/AdContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import { ROUTES } from '../navigation/routes';
import type { ChatScreenProps } from '../navigation/types';
import type { Message } from '../types/chat';

const ChatScreen: React.FC<ChatScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const { settings } = useSettings();
  const styles = createStyles(themeColors);
  const { initialMessage, initialPrompt } = route.params || {};
  const existingConversationId = (route.params as any)?.conversationId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const [conversationTitle, setConversationTitle] = useState<string>('Quick Answer'); // Renamed default title
  const scrollViewRef = useRef<ScrollView>(null);
  const { isLandscape: isLandscapeMode } = useOrientation();
  const isTabletDevice = isTablet();
  const isFocused = useIsFocused();
  const {
    isLimitReached,
    showLimitAlert,
    isLimitModalVisible,
    setLimitModalVisible,
    MAX_USER_PROMPTS,
    handleNewChat,
    useCredit,
    isPaidUser,
    hasReachedDailyAdLimit,
    userCredits,
    adsWatchedToday,
    maxAdsPerDay,
  } = useChatLimit();
  const { incrementInputCount, setShowRewarded, inputCount, setRewardCallback } = useAds();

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
      // Logic moved to global VoiceToTextProvider to avoid race conditions
      return () => { };
    }, [])
  );

  // Initialize storage and load existing conversation or send initial message
  useEffect(() => {
    const initialize = async () => {
      try {
        await chatStorageService.init();

        if (existingConversationId) {
          // Load existing conversation
          await loadConversation(existingConversationId);
        } else if (initialMessage) {
          // Start new conversation with initial message
          handleSend(initialMessage);
        } else if (initialPrompt) {
          // Pre-fill input field with template
          setInputText(initialPrompt);
        }
      } catch (error) {
        handleError(error);
      }
    };

    initialize();
  }, []);

  const loadConversation = async (convId: string) => {
    try {
      const conversation = await chatStorageService.getConversation(convId);
      if (conversation) {
        setConversationTitle(conversation.title);
      }

      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
      setMessages(messagesWithDate);
      setConversationId(convId);
      setTimeout(() => scrollToBottom(), 300);
    } catch (error) {
      handleError(error);
    }
  };

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const handleSend = async (text?: string) => {
    const messageText = text || inputText.trim();
    if (messageText.length === 0) return;

    if (userCredits <= 0) {
      console.log('[ChatScreen] Zero credits detected. Showing modal.');
      setLimitModalVisible(true);
      setInputText('');
      return;
    }

    // Allow normal chat
    console.log('[ChatScreen] Proceeding with message send...');

    try {
      // Create conversation if it doesn't exist
      let currentConversationId = conversationId;
      if (!currentConversationId) {
        // Create a short title from the first message (max 30 chars)
        const title = messageText.length > 30
          ? messageText.substring(0, 30) + '...'
          : messageText;
        currentConversationId = await chatStorageService.createConversation('simple', title, messageText);
        setConversationId(currentConversationId);
        setConversationTitle(title);
      }

      const timestamp = Date.now();
      const userMessage: Message = {
        id: Date.now().toString(),
        text: messageText,
        isUser: true,
        timestamp: new Date(timestamp),
      };

      // Add user message to UI
      setMessages(prev => [...prev, userMessage]);
      setInputText('');

      // Deduct 1 credit before proceeding
      console.log('[ChatScreen] Deducting credit...');
      const creditDeducted = await useCredit();
      if (!creditDeducted) {
        console.log('[ChatScreen] Credit deduction failed.');
        setLimitModalVisible(true);
        return;
      }
      console.log('[ChatScreen] Credit deducted successfully.');

      // Save user message to storage
      await chatStorageService.saveMessage(currentConversationId, messageText, true);

      // Increment ad input counter AFTER credit deduction - ONLY FOR FREE USERS
      if (!isPaidUser) {
        console.log('[ChatScreen] Incrementing input count...');
        incrementInputCount();
      }

      // Dismiss keyboard
      Keyboard.dismiss();

      // Scroll to bottom to show the new message
      setTimeout(() => scrollToBottom(), 300);

      // Show typing indicator
      setIsTyping(true);
      // Create a temporary message ID for streaming updates
      const aiMessageId = (Date.now() + 1).toString();
      let currentAIResponse = '';

      // Send message to Firebase with streaming simulation
      const response = await firebaseService.sendMessageStream(
        messageText,
        messages,
        (chunk) => {
          // Update the AI message in real-time as chunks arrive
          currentAIResponse = chunk;

          setMessages(prev => {
            // Check if AI message already exists
            const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);

            if (aiMessageIndex !== -1) {
              // Update existing AI message
              const updated = [...prev];
              updated[aiMessageIndex] = {
                ...updated[aiMessageIndex],
                text: currentAIResponse,
              };
              return updated;
            } else {
              // Add new AI message
              return [...prev, {
                id: aiMessageId,
                text: currentAIResponse,
                isUser: false,
                timestamp: new Date(),
              }];
            }
          });

          // Scroll to bottom as content updates
          setTimeout(() => scrollToBottom(), 100);
        }
      );

      // Ensure final message is set (in case streaming didn't add it)
      setMessages(prev => {
        const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);
        if (aiMessageIndex === -1) {
          return [...prev, {
            id: aiMessageId,
            text: response,
            isUser: false,
            timestamp: new Date(),
          }];
        }
        return prev;
      });

      // Save AI response to storage
      if (currentConversationId) {
        await chatStorageService.saveMessage(currentConversationId, response, false);
      }

      setIsTyping(false);
      setTimeout(() => scrollToBottom(), 300);
      setInputText("");
    } catch (error) {
      setIsTyping(false);

      // Show error message to user
      handleError(error, { onRetry: () => handleSend() });
    }
  };

  const handleCopy = (text: string) => {
    // console.log('Copy:', text);
    // Implement copy to clipboard
  };

  // Content width for tablet landscape
  const contentWidth = isTabletDevice && isLandscapeMode ? '70%' : '100%';

  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />
      <ChatHeader
        title={conversationTitle}
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={styles.content}
        // behavior={getKeyboardBehavior()}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <View style={[styles.messagesWrapper, isTabletDevice && isLandscapeMode && { alignItems: 'center' }]}>
          <ScrollView
            ref={scrollViewRef}
            style={[styles.messagesContainer, { width: contentWidth as any }]}
            contentContainerStyle={[
              styles.messagesContent,
              // If empty, allow content to grow so empty state can center itself
              messages.length === 0 && { flexGrow: 1 }
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 && !isTyping && (
              <ChatEmptyState />
            )}

            {messages.map((message, index) => (
              <View key={message.id}>
                <MessageBubble
                  message={message.text}
                  isUser={message.isUser}
                  timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                />

                {!message.isUser && index === messages.length - 1 && !isTyping && (
                  <MessageActions
                    onCopy={() => handleCopy(message.text)}
                  />
                )}
              </View>
            ))}

            {isTyping && (
              <MessageBubble
                isUser={false}
                message=""
                isLoading={true}
              />
            )}

          </ScrollView>
        </View>

        {!isPaidUser && userCredits <= 0 ? (
          <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
        ) : (
          <InputBar
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            placeholder="Type your message..."
            isLoading={isTyping}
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
        onWatchAd={() => {
          setRewardCallback(() => {
            console.log('🔄 Auto-starting New Chat after Reward...');
            handleNewChat(route.name);
          });
          setShowRewarded(true);
        }}
        onSubscribe={() => navigation.navigate(ROUTES.CREDITS)}
        hasReachedDailyAdLimit={hasReachedDailyAdLimit}
        adsWatchedToday={adsWatchedToday}
        maxAdsPerDay={maxAdsPerDay}
        canWatchAd={userCredits <= 0 && !hasReachedDailyAdLimit}
        showUpgrade={true}
      />
    </SafeAreaView>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  content: {
    flex: 1,
  },
  messagesWrapper: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    paddingBottom: 20,
  },
});

export default ChatScreen;
