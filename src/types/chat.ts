/**
 * YouTube Video Interface
 */
export interface YouTubeVideo {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  highResThumbnail: string;
  link: string;
  publishedAt: string;
  description: string;
}

/**
 * Recommendation Interface
 */
export interface Recommendation {
  title: string;
  name?: string; // Alternative to title for some recommendation types
  genre?: string;
  year?: number;
  description?: string;
  posterUrl?: string;
  trailerUrl?: string;
  author?: string;
  coverUrl?: string;
  cuisine?: string;
  location?: string;
  imageUrl?: string;
  image?: string; // Alternative field name for images
  type?: string;
  artist?: string;
  album?: string;
  youtube?: string;
  area?: string;
  instructions?: string;
  fullInstructions?: string; // Full cooking instructions for food
  ingredients?: Array<{ name: string; measure: string }>; // Ingredients list for food
  category?: string; // Food category (e.g., "Vegetarian", "Dessert")
  tags?: string[] | string; // Food tags from TheMealDB
  // Additional fields for detail screen
  rating?: string;
  duration?: string;
  rated?: string;
  director?: string;
  pages?: string;
  time?: string;
  servings?: string;
  // Travel-specific fields
  things_to_do?: string[];
  travel_tips?: string[];
  bestTime?: string; // Best time to visit (Travel category)
}

/**
 * Chat Message Interface
 */
export interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  videos?: YouTubeVideo[];
  rewriteType?: 'email' | 'chat' | 'text'; // For rewrite conversations
  recommendations?: Recommendation[]; // For recommendations
  recommendationType?: string; // 'movies', 'books', 'food', 'travel'
  attribution?: string; // Footer attribution (e.g., "Travel information is provided by Wikivoyage.")
  corrections?: Array<{
    original: string;
    corrected: string;
    type: string;
  }>; // For grammar check corrections
  itinerary?: any[]; // For travel itinerary
  hasItinerary?: boolean;
  selectedCategory?: string; // For recommendations
  fromLanguage?: string; // For translation
  toLanguage?: string; // For translation
  selectedTone?: string; // For rewrite
  selectedCategoryMetadata?: string; // Alternative for category restoration
}

/**
 * Chat State Interface
 */
export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}
