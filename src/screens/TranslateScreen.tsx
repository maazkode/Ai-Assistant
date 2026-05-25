import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import { useAds } from '../context/AdContext';
import {
  InputBar,
  TranslateHeader,
  TranslateEmptyState,
  MessageBubble,
  TranslationMessage,
  TranslateLanguagePicker,
  TranslateLanguagePickerModal,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import { spacing } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import { Language, LANGUAGES } from '../types/languages';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import type { TranslateScreenProps } from '../navigation/types';
import type { Message } from '../types/chat';

const TranslateScreen: React.FC<TranslateScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const { initialPrompt } = route.params || {};
  const [selectedFrom, setSelectedFrom] = useState<Language>(LANGUAGES[0]); // English
  const [selectedTo, setSelectedTo] = useState<Language>(LANGUAGES[2]); // French
  const [inputText, setInputText] = useState(initialPrompt || '');
  const existingConversationId = (route.params as any)?.conversationId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [pickingFor, setPickingFor] = useState<'from' | 'to'>('from');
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

  const hasLoadedRef = useRef(false);

  // Initial scroll fix and storage initialization
  useEffect(() => {
    const initialize = async () => {
      try {
        await chatStorageService.init();
        if (existingConversationId && !hasLoadedRef.current) {
          await loadConversation(existingConversationId);
          hasLoadedRef.current = true;
        }
      } catch (error) {
        handleError(error);
      }
    };
    initialize();

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, existingConversationId]);

  const loadConversation = async (convId: string) => {
    try {
      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));

      // Search for language metadata to restore UI state
      const metadataMsg = storedMessages.find((m: any) => m.fromLanguage || m.toLanguage);
      if (metadataMsg) {
        if (metadataMsg.fromLanguage) {
          const from = LANGUAGES.find(l => l.name === metadataMsg.fromLanguage);
          if (from) setSelectedFrom(from);
        }
        if (metadataMsg.toLanguage) {
          const to = LANGUAGES.find(l => l.name === metadataMsg.toLanguage);
          if (to) setSelectedTo(to);
        }
      }

      setMessages(messagesWithDate);
      setConversationId(convId);
    } catch (error) {
      handleError(error);
    }
  };

  const handleSwapLanguages = () => {
    const temp = selectedFrom;
    setSelectedFrom(selectedTo);
    setSelectedTo(temp);
  };

  const handleLanguageSelect = (language: Language) => {
    if (pickingFor === 'from') {
      setSelectedFrom(language);
    } else {
      setSelectedTo(language);
    }
    setShowLanguagePicker(false);
  };

  const openLanguagePicker = (type: 'from' | 'to') => {
    setPickingFor(type);
    setShowLanguagePicker(true);
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    if (isLimitReached(messages)) {
      showLimitAlert();
      setInputText('');
      return;
    }

    const messageText = inputText.trim();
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

    try {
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


      // Create conversation if it doesn't exist
      let currentConversationId = conversationId;
      if (!currentConversationId) {
        const title = 'Translate: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
        currentConversationId = await chatStorageService.createConversation('translate', title, messageText);
        setConversationId(currentConversationId);
      }

      // Save user message to storage
      await chatStorageService.saveMessage(currentConversationId, messageText, true, undefined, {
        fromLanguage: selectedFrom.name,
        toLanguage: selectedTo.name
      });

      setIsLoading(true);

      const aiMessageId = (Date.now() + 1).toString();

      const response = await firebaseService.sendTranslateMessageStream(
        messageText,
        selectedFrom.name,
        selectedTo.name,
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

      // Save AI message to storage
      await chatStorageService.saveMessage(currentConversationId, response, false);
    } catch (error) {
      handleError(error, { onRetry: () => handleSend() });
    } finally {
      setIsLoading(false);
    }
  };

  const showChatUI = messages.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />

      <TranslateHeader onBack={() => navigation.goBack()} />

      {showChatUI && (
        <TranslateLanguagePicker
          selectedFrom={selectedFrom}
          selectedTo={selectedTo}
          onOpenPicker={openLanguagePicker}
          onSwap={handleSwapLanguages}
        />
      )}

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        // behavior={getKeyboardBehavior()}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            showChatUI ? styles.chatContent : styles.emptyStateContent,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!showChatUI ? (
            <TranslateEmptyState
              selectedFrom={selectedFrom}
              selectedTo={selectedTo}
              onOpenPicker={openLanguagePicker}
              onSwap={handleSwapLanguages}
            />
          ) : (
            <>
              {messages.map((message: Message) => (
                <TranslationMessage key={message.id} message={message} />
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
            placeholder="Enter text to translate"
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

      <TranslateLanguagePickerModal
        visible={showLanguagePicker}
        onClose={() => setShowLanguagePicker(false)}
        onSelect={handleLanguageSelect}
        pickingFor={pickingFor}
      />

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
  scrollContent: {
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    flexGrow: 1,
  },
  chatContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  emptyStateContent: {
    justifyContent: 'center',
    paddingBottom: spacing.xl * 2,
  },
});

export default TranslateScreen;
