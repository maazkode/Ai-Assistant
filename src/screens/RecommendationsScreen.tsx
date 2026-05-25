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
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit, usePromptHandler } from '../hooks';
import { useAds } from '../context/AdContext';
import {
  InputBar,
  RecommendationsHeader,
  RecommendationsEmptyState,
  RecommendationCard,
  RecommendationCategoryTabs,
  MessageBubble,
  ChatLimitModal,
  ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import { spacing, typography } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import liveRecommendationService from '../services/liveRecommendationService';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import type { Message, Recommendation } from '../types/chat';
import type { RecommendationsScreenProps } from '../navigation/types';

const categories = [
  {
    id: 'Movies', label: 'Movies', icon: '🎬',
    description: 'Discover your next favorite film or series',
  },
  {
    id: 'Books', label: 'Books', icon: '📚',
    description: 'Find your next great read across any genre',
  },
  {
    id: 'Music', label: 'Music', icon: '🎵',
    description: 'Explore new artists and songs you\'ll love',
  },
  {
    id: 'Travel', label: 'Travel', icon: '✈️',
    description: 'Plan your next adventure to amazing destinations',
  },
  {
    id: 'Food', label: 'Food', icon: '🍔',
    description: 'Discover amazing recipes and restaurants',
  },
];

const RecommendationsScreen: React.FC<RecommendationsScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);
  const [categoryMessages, setCategoryMessages] = useState<Record<string, Message[]>>({});
  const [inputText, setInputText] = useState('');
  const { submitPrompt, isLoading, errorState } = usePromptHandler();
  const existingConversationId = (route.params as any)?.conversationId;
  const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
  const [selectedCategory, setSelectedCategory] = useState('Movies');
  // Derived: only the active category's messages are visible
  const messages = categoryMessages[selectedCategory] || [];
  // True once the user has sent at least one message in any category
  const hasAnyMessages = Object.values(categoryMessages).some(msgs => msgs.length > 0);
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

  // Initialize storage
  useEffect(() => {
    const initialize = async () => {
      try {
        await chatStorageService.init();
        const params = route.params as any;
        if (params?.initialRecommendations) {
          // Handle pre-populated mock/external data
          // Paranoid Filter: Require both title and image
          const filteredRecs = (params.initialRecommendations || []).filter((r: any) =>
            r.title && r.title.trim().length > 1 &&
            r.image && r.image.startsWith('http')
          );
          const mockMsg: Message = {
            id: 'mock-' + Date.now(),
            text: params.initialMessage || 'Here are some top recommendations for you:',
            isUser: false,
            timestamp: new Date(),
            recommendations: filteredRecs,
            recommendationType: params.initialType || 'movies'
          };
          const initCategory = params.initialCategory || 'Movies';
          setCategoryMessages(prev => ({ ...prev, [initCategory]: [mockMsg] }));
          setSelectedCategory(initCategory);
        } else if (existingConversationId) {
          await loadConversation(existingConversationId);
        }
      } catch (error) {
        handleError(error);
      }
    };
    initialize();
  }, []);

  const loadConversation = async (convId: string) => {
    try {
      const storedMessages = await chatStorageService.getMessages(convId);
      const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));

      // Restore category if present in metadata
      let restoredCategory = selectedCategory;
      const metadataMsg = storedMessages.find((m: any) => m.selectedCategory || m.recommendationType);
      if (metadataMsg) {
        const catId = metadataMsg.selectedCategory || metadataMsg.recommendationType;
        if (catId) {
          const cat = categories.find(c => c.id.toLowerCase() === catId.toLowerCase());
          if (cat) {
            restoredCategory = cat.id;
            setSelectedCategory(cat.id);
          }
        }
      }

      setCategoryMessages(prev => ({ ...prev, [restoredCategory]: messagesWithDate }));
      setConversationId(convId);
    } catch (error) {
      handleError(error);
    }
  };

  const handleSend = async () => {
    if (isLoading) return;

    const messageText = inputText.trim();
    if (!messageText) {
      // Use the global prompt handler for the empty validation UI
      await submitPrompt(messageText, async () => { });
      return;
    }

    if (isLimitReached(messages)) {
      showLimitAlert();
      setInputText('');
      return;
    }

    Keyboard.dismiss();

    // Capture category at call-time so async response always lands in the right bucket
    const activeCategory = selectedCategory;
    const timestamp = Date.now();
    const userMessage: Message = {
      id: timestamp.toString(),
      text: messageText,
      isUser: true,
      timestamp: new Date(timestamp),
    };

    setCategoryMessages(prev => ({
      ...prev,
      [activeCategory]: [...(prev[activeCategory] || []), userMessage],
    }));
    setInputText('');

    await submitPrompt(
      messageText,
      async () => {
        // Deduct 1 credit before proceeding
        const creditDeducted = await useCredit();
        if (!creditDeducted) {
          showLimitAlert();
          return;
        }

        // Create conversation if it doesn't exist
        let currentConversationId = conversationId;
        if (!currentConversationId) {
          const title = 'Recommendation: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
          currentConversationId = await chatStorageService.createConversation('recommendations', title, messageText);
          setConversationId(currentConversationId);
        }

        // 1. Get the conversational text from OpenAI (Only for the bubble)
        const response = await firebaseService.sendRecommendationsMessage(
          messageText,
          messages,
          selectedCategory
        );

        // 2. Extract keywords for the Free API search
        const searchKeyword = messageText.replace(/give me|show me|find|search for|some|i want|related to/gi, '').trim();

        // 3. Fetch perfect cards from Free APIs based on category
        let liveRecs: Recommendation[] = [];
        const fastCategories = ['Movies', 'Books', 'Music', 'Food'];

        if (fastCategories.includes(selectedCategory)) {
          switch (selectedCategory) {
            case 'Movies': liveRecs = await liveRecommendationService.fetchLiveMovies(searchKeyword); break;
            case 'Books': liveRecs = await liveRecommendationService.fetchLiveBooks(searchKeyword); break;
            case 'Music': liveRecs = await liveRecommendationService.fetchLiveMusic(searchKeyword); break;
            case 'Food': liveRecs = await liveRecommendationService.fetchLiveFood(searchKeyword); break;
          }
        }

        // If no live results found (or Travel category), fallback to filtered AI results if any exist
        if (liveRecs.length === 0) {
          liveRecs = (response.recommendations || []).map((rec: any) => ({
            ...rec,
            title: rec.title || rec.name,
            image: rec.image || rec.imageUrl || rec.posterUrl || rec.coverUrl
          })).filter((rec: any) =>
            rec.title && rec.title.trim().length > 1
          );
        }

        // 4. Combine AI bubble + Free API cards
        const recommendationMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.message || `Here are some ${selectedCategory.toLowerCase()} related to "${searchKeyword}":`,
          isUser: false,
          timestamp: new Date(),
          recommendations: liveRecs,
          recommendationType: response.type || selectedCategory.toLowerCase(),
        };

        setCategoryMessages(prev => ({
          ...prev,
          [activeCategory]: [...(prev[activeCategory] || []), recommendationMessage],
        }));

        // 5. Save AI message (with our perfect cards) to storage
        await chatStorageService.saveMessage(
          currentConversationId,
          recommendationMessage.text,
          false,
          undefined,
          {
            recommendations: recommendationMessage.recommendations,
            recommendationType: recommendationMessage.recommendationType
          }
        );
      },
      {
        onSuccess: () => {
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 300);
        }
      }
    );
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    // Each category maintains its own conversation thread
    setConversationId(null);
  };

  const showChatUI = messages.length > 0;
  const activeCategoryMeta = categories.find(c => c.id === selectedCategory);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />

      <RecommendationsHeader onBack={() => navigation.goBack()} />

      {hasAnyMessages && (
        <RecommendationCategoryTabs
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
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
            showChatUI && styles.chatContent,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!showChatUI ? (
            hasAnyMessages && activeCategoryMeta ? (
              // Category switched — show contextual welcome for new category
              <View style={styles.categoryWelcomeContainer}>
                <Text style={styles.categoryWelcomeIcon}>{activeCategoryMeta.icon}</Text>
                <Text style={styles.categoryWelcomeTitle}>{activeCategoryMeta.label}</Text>
                <Text style={styles.categoryWelcomeDesc}>{activeCategoryMeta.description}</Text>
              </View>
            ) : (
              <RecommendationsEmptyState
                selectedCategory={selectedCategory}
                onSelectCategory={handleCategorySelect}
              />
            )
          ) : (
            <>
              {messages.map((message: Message) => (
                <View key={message.id}>
                  <MessageBubble
                    message={message.text}
                    isUser={message.isUser}
                    timestamp={message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    userBubbleColor={isDark ? themeColors.primary : '#8B5CF6'}
                  />

                  {!message.isUser && message.recommendations && message.recommendations.length > 0 && (
                    <View style={styles.recommendationsContainer}>
                      <View style={styles.recommendationsGrid}>
                        {message.recommendations
                          .filter((rec: Recommendation) => rec.title && rec.title.trim().length > 1)
                          .map((rec: Recommendation, index: number) => (
                            <RecommendationCard
                              key={index}
                              recommendation={rec}
                              type={message.recommendationType || 'movies'}
                            />
                          ))}
                      </View>

                      {message.recommendationType === 'travel' && (
                        <View style={styles.attributionContainer}>
                          <Text style={styles.attributionText}>
                            Travel information is provided by Wikivoyage.
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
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
            placeholder="Find recommendations…"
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
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  chatContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    flexGrow: 1,
  },
  recommendationsContainer: {
    marginBottom: spacing.lg,
  },
  recommendationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  showSimilarContainer: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  showSimilarButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 25,
    backgroundColor: themeColors.background.secondary,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  showSimilarText: {
    fontSize: 14,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.medium,
  },
  attributionContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: themeColors.border.light,
    alignItems: 'center',
  },
  attributionText: {
    fontSize: 12,
    color: themeColors.text.tertiary,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  categoryWelcomeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl * 2,
    paddingBottom: spacing.xl,
  },
  categoryWelcomeIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  categoryWelcomeTitle: {
    fontSize: 28,
    fontFamily: typography.fontFamily.bold,
    color: themeColors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  categoryWelcomeDesc: {
    fontSize: 15,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
});

export default RecommendationsScreen;
