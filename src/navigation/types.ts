import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Message, Recommendation } from '../types/chat';

/**
 * Root Stack Navigator Parameter List
 * Defines all routes and their parameters in the app
 */
export type RootStackParamList = {
  Welcome: undefined;
  Home: undefined;
  Search: undefined;
  Chat: {
    initialMessage?: string;
    initialPrompt?: string;
    conversationHistory?: Message[];
    conversationId?: string;
  };
  CookingChat: {
    conversationId?: string;
  };
  Rewrite: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Explain: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Brainstorm: {
    conversationId?: string;
    initialPrompt?: string;
  };
  GrammarCheck: {
    conversationId?: string;
    initialPrompt?: string;
  };
  LifeAdvice: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Recommendations: {
    conversationId?: string;
    initialRecommendations?: Recommendation[];
    initialMessage?: string;
  };
  CodeHelper: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Translate: {
    conversationId?: string;
    initialPrompt?: string;
  };
  TravelItinerary: {
    conversationId?: string;
  };
  TravelDayDetail: {
    dayData: any; // We can be more specific if we define the type
  };
  RecommendationDetail: {
    recommendation: Recommendation;
    type: string;
  };
  Settings: undefined;
  QuickAnswer: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Summarize: {
    conversationId?: string;
    initialPrompt?: string;
  };
  Credits: undefined;
  PremiumPaywall: { fromOnboarding?: boolean } | undefined;
};

/**
 * Screen Props Types
 * Used for type-safe navigation and route params in each screen
 */
export type WelcomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Welcome'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type SearchScreenProps = NativeStackScreenProps<RootStackParamList, 'Search'>;
export type ChatScreenProps = NativeStackScreenProps<RootStackParamList, 'Chat'>;
export type CookingChatScreenProps = NativeStackScreenProps<RootStackParamList, 'CookingChat'>;
export type RewriteScreenProps = NativeStackScreenProps<RootStackParamList, 'Rewrite'>;
export type ExplainScreenProps = NativeStackScreenProps<RootStackParamList, 'Explain'>;
export type BrainstormScreenProps = NativeStackScreenProps<RootStackParamList, 'Brainstorm'>;
export type GrammarCheckScreenProps = NativeStackScreenProps<RootStackParamList, 'GrammarCheck'>;
export type LifeAdviceScreenProps = NativeStackScreenProps<RootStackParamList, 'LifeAdvice'>;
export type RecommendationsScreenProps = NativeStackScreenProps<RootStackParamList, 'Recommendations'>;
export type CodeHelperScreenProps = NativeStackScreenProps<RootStackParamList, 'CodeHelper'>;
export type TranslateScreenProps = NativeStackScreenProps<RootStackParamList, 'Translate'>;
export type TravelItineraryScreenProps = NativeStackScreenProps<RootStackParamList, 'TravelItinerary'>;
export type TravelDayDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'TravelDayDetail'>;
export type RecommendationDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'RecommendationDetail'>;
export type SettingsScreenProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;
export type QuickAnswerScreenProps = NativeStackScreenProps<RootStackParamList, 'QuickAnswer'>;
export type SummarizeScreenProps = NativeStackScreenProps<RootStackParamList, 'Summarize'>;
export type CreditsScreenProps = NativeStackScreenProps<RootStackParamList, 'Credits'>;
export type PremiumPaywallScreenProps = NativeStackScreenProps<RootStackParamList, 'PremiumPaywall'>;

/**
 * Navigation prop type for use in components
 */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
