/**
 * Route Names Constants
 * Centralized route name definitions for type-safe navigation
 */
export const ROUTES = {
  WELCOME: 'Welcome',
  HOME: 'Home',
  SEARCH: 'Search',
  CHAT: 'Chat',
  COOKING_CHAT: 'CookingChat',
  REWRITE: 'Rewrite',
  EXPLAIN: 'Explain',
  BRAINSTORM: 'Brainstorm',
  GRAMMAR_CHECK: 'GrammarCheck',
  LIFE_ADVICE: 'LifeAdvice',
  RECOMMENDATIONS: 'Recommendations',
  CODE_HELPER: 'CodeHelper',
  TRANSLATE: 'Translate',
  TRAVEL_ITINERARY: 'TravelItinerary',
  TRAVEL_DAY_DETAIL: 'TravelDayDetail',
  RECOMMENDATION_DETAIL: 'RecommendationDetail',
  SETTINGS: 'Settings',
  QUICK_ANSWER: 'QuickAnswer',
  SUMMARIZE: 'Summarize',
  CREDITS: 'Credits',
  PREMIUM_PAYWALL: 'PremiumPaywall',
} as const;

export type RouteNames = typeof ROUTES[keyof typeof ROUTES];
