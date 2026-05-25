import type { Recommendation } from '../types/chat';

/**
 * Extracts meaningful search keywords from a recommendation
 */
export const getRecommendationKeyword = (recommendation: Recommendation, type: string): string => {
    const title = recommendation.title.toLowerCase();
    const typeStr = (type || '').toLowerCase();

    // Map common types to generic high-quality search terms
    const typeMapping: { [key: string]: string } = {
        'food': 'gourmet,dish',
        'movies': 'cinema,movie',
        'books': 'book,reading',
        'music': 'concert,performance',
        'travel': 'destination,scenery',
    };

    // Extract meaningful words from the title for specific searches
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'with', 'for', 'show', 'best', 'latest', 'today'];
    const meaningfulWords = title
        .split(/\s+/)
        .filter((word: string) => word.length > 2 && !stopWords.includes(word))
        .slice(0, 2);

    if (meaningfulWords.length > 0) {
        return `${meaningfulWords.join(',')},${typeMapping[typeStr] || typeStr}`;
    }

    return typeMapping[typeStr] || typeStr || 'scenery';
};

/**
 * Returns a reliable fallback image for a given recommendation category
 */
export const getCategoryFallbackImage = (type: string): string => {
    const fallbacks: Record<string, string> = {
        movies: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800',
        books: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800',
        music: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800',
        food: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
        travel: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'
    };
    return fallbacks[type?.toLowerCase()] || fallbacks.movies;
};

/**
 * Validates and sanitizes a given image URL. Returns null for SVGs or invalid schemas.
 */
export const getValidImageUrl = (providedUrl: string | undefined | null): string | null => {
    if (!providedUrl || typeof providedUrl !== 'string') return null;
    
    // Ignore invalid formats like SVGs which crash React Native's <Image> component
    const lowerUrl = providedUrl.toLowerCase();
    if (lowerUrl.endsWith('.svg') || lowerUrl.endsWith('.svg.png')) {
        return null;
    }

    if (providedUrl.startsWith('http:') || providedUrl.startsWith('https:')) {
        // Enforce HTTPS
        return providedUrl.startsWith('http:') ? providedUrl.replace('http:', 'https:') : providedUrl;
    }

    return null;
};
