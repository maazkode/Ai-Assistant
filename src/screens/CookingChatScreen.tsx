import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  StatusBar,
  Keyboard,
  View,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import {
  InputBar,
  CookingHeader,
  CookingEmptyState,
  MessageBubble,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { spacing, borderRadius, typography } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import { moderateScale } from '../utils/responsive';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import { useAds } from '../context/AdContext';
import { ROUTES } from '../navigation/routes';
import type { Message } from '../types/chat';
import type { CookingChatScreenProps } from '../navigation/types';
import RecipeMessage from '../components/chat/RecipeMessage';

const CookingChatScreen: React.FC<CookingChatScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const existingConversationId = (route.params as any)?.conversationId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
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
  const { setShowRewarded, setRewardCallback } = useAds();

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

  const handleMicPress = async () => {
    if (!isListening) {
      resetText();
      setInputText('');
    }
    await toggleListening(isFocused, route.name);
  };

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

    if (userCredits <= 0) {
      console.log('[CookingChat] Zero credits detected. Showing modal.');
      setLimitModalVisible(true);
      setInputText('');
      return;
    }

    // Allow normal chat
    console.log('[CookingChat] Proceeding with message send...');

    const messageText = inputText.trim();

    try {
      let currentConversationId = conversationId;
      if (!currentConversationId) {
        const title = messageText.substring(0, 50) + (messageText.length > 50 ? '...' : '');
        currentConversationId = await chatStorageService.createConversation('cooking', title, messageText);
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
      console.log('[CookingChat] Deducting credit...');
      const creditDeducted = await useCredit();
      if (!creditDeducted) {
        console.log('[CookingChat] Credit deduction failed.');
        setLimitModalVisible(true);
        return;
      }
      console.log('[CookingChat] Credit deducted successfully.');

      // Save user message to storage
      await chatStorageService.saveMessage(currentConversationId, messageText, true);

      // Increment ad input counter AFTER credit deduction
      console.log('[CookingChat] Incrementing input count...');
      // Increment ad input counter - ONLY FOR FREE USERS
      if (!isPaidUser) {
        incrementInputCount();
      }


      setIsLoading(true);

      const response = await firebaseService.sendCookingMessage(messageText);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.message,
        isUser: false,
        timestamp: new Date(),
        videos: response.videos,
      };

      setMessages((prev: Message[]) => [...prev, aiMessage]);
      await chatStorageService.saveMessage(currentConversationId, response.message, false, response.videos);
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

      <CookingHeader onBack={() => navigation.goBack()} />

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
            !showChatUI && styles.emptyMessagesContent,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!showChatUI ? (
            <CookingEmptyState />
          ) : (
            messages.map((message: Message) => (
              message.isUser ? (
                <MessageBubble
                  key={message.id}
                  message={message.text}
                  isUser={true}
                  timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                />
              ) : (
                <MessageBubble
                  key={message.id}
                  message={message.text}
                  isUser={false}
                  timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                >
                  <RecipeMessage text={message.text} videos={message.videos} />
                </MessageBubble>
              )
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

        {!isPaidUser && userCredits <= 0 ? (
          <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
        ) : (
          <InputBar
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            placeholder="Cooking help here..."
            isLoading={isLoading}
            isListening={isListening}
            onVoicePress={handleMicPress}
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
    paddingBottom: spacing.xl,
  },
  emptyMessagesContent: {
    justifyContent: 'center',
    paddingBottom: 0,
  },
  aiMessageContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-start',
    width: '100%',
  },
  avatarContainer: {
    marginTop: spacing.xs,
    marginRight: spacing.sm,
  },
  aiAvatar: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiBubble: {
    flex: 1,
    backgroundColor: themeColors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    shadowColor: themeColors.shadow.dark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
});

export default CookingChatScreen;
