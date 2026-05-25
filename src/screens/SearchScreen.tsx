import React, { useState, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import SearchHistoryCard from '../components/search/SearchHistoryCard';
import { typography, spacing } from '../theme';
import { isTablet } from '../utils/responsive';
import { useOrientation } from '../hooks/useOrientation';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import chatStorageService, { Conversation } from '../services/chatStorage.service';
import type { SearchScreenProps } from '../navigation/types';
import { ROUTES } from '../navigation/routes';
import { getIconForConversation } from '../utils/historyUtils';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import {
  SearchHeader,
  SearchEmptyState,
} from '../components';

const SearchScreen: React.FC<SearchScreenProps> = ({ navigation, route }) => {
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors);
  const [searchQuery, setSearchQuery] = useState('');
  const [allConversations, setAllConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isLandscape: isLandscapeMode } = useOrientation();
  const isTabletDevice = isTablet();
  const isFocused = useIsFocused();

  const {
    text: voiceText,
    isListening,
    toggleListening,
    resetText
  } = useGlobalVoiceToText();

  // Sync voice text to input
  useEffect(() => {
    if (isListening && voiceText) {
      setSearchQuery(voiceText);
    }
  }, [voiceText, isListening]);

  // Stop listening when leaving the screen
  useFocusEffect(
    React.useCallback(() => {
      return () => { };
    }, [])
  );

  // Load conversations from database
  useEffect(() => {
    const loadConversations = async () => {
      try {
        await chatStorageService.init();
        const conversations = await chatStorageService.getAllConversations();
        setAllConversations(conversations);
      } catch (error) {
      handleError(error);
    } finally {
        setIsLoading(false);
      }
    };

    loadConversations();

    // Reload when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadConversations();
    });

    return unsubscribe;
  }, [navigation]);

  // Handle search submission
  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      navigation.navigate(ROUTES.CHAT, {
        initialMessage: searchQuery.trim(),
      });
    }
  };

  const handleVoicePress = async () => {
    if (!isListening) {
      resetText();
      setSearchQuery('');
    }
    await toggleListening(isFocused, route.name);
  };

  // Helper function to format timestamp
  const formatTimestamp = (timestamp: number): string => {
    const conversationDate = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - conversationDate.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInHours < 24) return diffInHours === 1 ? '1 hour ago' : `${diffInHours} hours ago`;
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return conversationDate.toLocaleDateString();
  };

  // Map conversations to history items format using shared icon utility
  const historyItems = allConversations.map(conversation => ({
    id: conversation.id,
    icon: getIconForConversation(conversation.type, conversation.title, conversation.preview),
    title: conversation.title,
    category: conversation.type,
    timestamp: formatTimestamp(conversation.updatedAt),
    preview: conversation.preview || '',
    conversationType: conversation.type,
    conversationId: conversation.id,
  }));

  // Filter history based on search query
  const filteredHistory = historyItems.filter(item => {
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.preview.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    return true;
  });

  const handleHistoryPress = (conversationType: string, conversationId: string) => {
    if (conversationType === 'cooking') {
      navigation.navigate(ROUTES.COOKING_CHAT, { conversationId });
    } else if (conversationType === 'rewrite') {
      navigation.navigate(ROUTES.REWRITE, { conversationId });
    } else if (conversationType === 'explain') {
      navigation.navigate(ROUTES.EXPLAIN, { conversationId });
    } else if (conversationType === 'brainstorm') {
      navigation.navigate(ROUTES.BRAINSTORM, { conversationId });
    } else if (conversationType === 'grammar') {
      navigation.navigate(ROUTES.GRAMMAR_CHECK, { conversationId });
    } else if (conversationType === 'lifeAdvice') {
      navigation.navigate(ROUTES.LIFE_ADVICE, { conversationId });
    } else if (conversationType === 'planner') {
      navigation.navigate(ROUTES.TRAVEL_ITINERARY as any, { conversationId });
    } else if (conversationType === 'translate') {
      navigation.navigate(ROUTES.TRANSLATE as any, { conversationId });
    } else if (conversationType === 'recommendations') {
      navigation.navigate(ROUTES.RECOMMENDATIONS as any, { conversationId });
    } else if (conversationType === 'code') {
      navigation.navigate(ROUTES.CODE_HELPER as any, { conversationId });
    } else if (conversationType === 'quickAnswer') {
      navigation.navigate(ROUTES.QUICK_ANSWER as any, { conversationId });
    } else if (conversationType === 'summarize') {
      navigation.navigate(ROUTES.SUMMARIZE as any, { conversationId });
    } else {
      navigation.navigate(ROUTES.CHAT, { conversationId });
    }
  };

  const contentWidth = isTabletDevice && isLandscapeMode ? '70%' : '100%';
  const horizontalPadding = spacing.lg;

  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        // behavior={getKeyboardBehavior()}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <SearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onBack={() => navigation.goBack()}
          isListening={isListening}
          onVoicePress={handleVoicePress}
          horizontalPadding={horizontalPadding}
        />

        <View style={[styles.historyWrapper, isTabletDevice && isLandscapeMode && { alignItems: 'center' }]}>
          <ScrollView
            style={[styles.historyList, { width: contentWidth as any }]}
            contentContainerStyle={[
              styles.historyContent,
              { paddingHorizontal: horizontalPadding },
              (isLoading || filteredHistory.length === 0) && styles.flexGrow
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {isLoading || filteredHistory.length === 0 ? (
              <SearchEmptyState
                isLoading={isLoading}
                searchQuery={searchQuery}
              />
            ) : (
              filteredHistory.map((item) => (
                <SearchHistoryCard
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  category={item.category}
                  timestamp={item.timestamp}
                  preview={item.preview}
                  onPress={() => handleHistoryPress(item.conversationType, item.conversationId)}
                />
              ))
            )}
            {/* Bottom padding */}
            <View style={styles.bottomPadding} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  historyWrapper: {
    flex: 1,
  },
  historyList: {
    flex: 1,
  },
  historyContent: {
    paddingTop: spacing.lg,
  },
  bottomPadding: {
    height: spacing.xl,
  },
  flexGrow: {
    flexGrow: 1,
  },
});

export default SearchScreen;
