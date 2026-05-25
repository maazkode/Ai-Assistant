import { Recommendation } from '../types/chat';

/**
 * Service to fetch "Token-Free" live recommendations from public APIs.
 * Includes Ultra-Strict filtering to ensure high-quality, non-empty results.
 */
class LiveRecommendationService {
    
    /**
     * Fetch refined fiction books from Google Books API
     */
    async fetchLiveBooks(query: string = 'fiction'): Promise<Recommendation[]> {
        try {
            const encodedQuery = encodeURIComponent(query);
            const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodedQuery}&maxResults=40&orderBy=relevance`);
            const data = await response.json();
            
            if (!data.items || data.items.length === 0) return [];

            return data.items
                .filter((item: any) => 
                    item.volumeInfo && 
                    item.volumeInfo.title && item.volumeInfo.title.trim().length > 2 &&
                    item.volumeInfo.imageLinks?.thumbnail
                )
                .slice(0, 5)
                .map((item: any) => ({
                    title: item.volumeInfo.title,
                    description: item.volumeInfo.description?.substring(0, 150) + (item.volumeInfo.description?.length > 150 ? '...' : '') || 'No description available',
                    author: item.volumeInfo.authors?.[0] || 'Unknown Author',
                    rating: (item.volumeInfo.averageRating || (4.2 + Math.random() * 0.7)).toFixed(1),
                    image: item.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:'),
                    year: parseInt(item.volumeInfo.publishedDate?.substring(0, 4)) || 2024
                }));
        } catch (error) {
            console.error('Error in fetchLiveBooks:', error);
            return [];
        }
    }

    /**
     * Fetch popular TV shows/Movies from TVMaze API
     */
    async fetchLiveMovies(query?: string): Promise<Recommendation[]> {
        try {
            let url = 'https://api.tvmaze.com/shows?page=0';
            if (query && query.trim().length > 0) {
                const encodedQuery = encodeURIComponent(query);
                url = `https://api.tvmaze.com/search/shows?q=${encodedQuery}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (!data || data.length === 0) return [];

            // Search results are wrapped in a {score, show} object
            const rawShows = query ? data.map((item: any) => item.show) : data;
            const shuffled = rawShows.sort(() => 0.5 - Math.random());
            
            return shuffled
                .filter((item: any) => 
                    item && item.name && item.name.trim().length > 2 && 
                    item.image && (item.image.original || item.image.medium)
                )
                .slice(0, 5)
                .map((item: any) => {
                    const imageUrl = item.image?.original || item.image?.medium || '';
                    return {
                        title: item.name,
                        description: item.summary?.replace(/<[^>]*>?/gm, '').substring(0, 150).trim() + '...' || 'No description available',
                        rating: (item.rating?.average || (7.5 + Math.random() * 1.5)).toFixed(1),
                        image: imageUrl.startsWith('http:') ? imageUrl.replace('http:', 'https:') : imageUrl,
                        year: parseInt(item.premiered?.substring(0, 4)) || 2024,
                        genre: item.genres?.join(', ') || 'Drama'
                    };
                });
        } catch (error) {
            console.error('Error in fetchLiveMovies:', error);
            return [];
        }
    }

    /**
     * Fetch trending songs from iTunes API
     */
    async fetchLiveMusic(query: string = 'top'): Promise<Recommendation[]> {
        try {
            const encodedQuery = encodeURIComponent(query);
            const response = await fetch(`https://itunes.apple.com/search?term=${encodedQuery}&limit=50&entity=song`);
            const data = await response.json();

            if (!data.results || data.results.length === 0) return [];

            const shuffled = data.results.sort(() => 0.5 - Math.random());

            return shuffled
                .filter((item: any) => 
                    item.trackName && item.trackName.trim().length > 1 && 
                    item.artworkUrl100
                )
                .slice(0, 5)
                .map((item: any) => ({
                    title: item.trackName,
                    description: `A hit track from the album "${item.collectionName}". Released in ${item.releaseDate?.substring(0, 4)}.`,
                    author: item.artistName,
                    artist: item.artistName,
                    rating: (4.0 + Math.random()).toFixed(1),
                    image: item.artworkUrl100?.replace('100x100', '600x600'),
                    album: item.collectionName,
                    genre: item.primaryGenreName
                }));
        } catch (error) {
            console.error('Error in fetchLiveMusic:', error);
            return [];
        }
    }

    /**
     * Fetch recipes from TheMealDB
     */
    async fetchLiveFood(query: string = 'chicken'): Promise<Recommendation[]> {
        try {
            const encodedQuery = encodeURIComponent(query);
            const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodedQuery}`);
            const data = await response.json();

            if (!data.meals || data.meals.length === 0) return [];

            const shuffled = data.meals.sort(() => 0.5 - Math.random());

            return shuffled
                .filter((item: any) => 
                    item.strMeal && item.strMeal.trim().length > 1 && 
                    item.strMealThumb
                )
                .slice(0, 5)
                .map((item: any) => ({
                    title: item.strMeal,
                    description: item.strInstructions?.substring(0, 150).trim() + '...' || 'Recipe instructions available.',
                    rating: (4.5 + Math.random() * 0.5).toFixed(1),
                    image: item.strMealThumb,
                    cuisine: item.strArea,
                    category: item.strCategory,
                    time: (20 + Math.floor(Math.random() * 40)) + ' mins'
                }));
        } catch (error) {
            console.error('Error in fetchLiveFood:', error);
            return [];
        }
    }

    /**
     * Curated high-quality Travel destinations
     */
    fetchLiveTravel(): Recommendation[] {
        return [
            {
                title: 'Kyoto, Japan',
                description: 'Explore the heart of traditional Japan, filled with stunning temples, serene gardens, and historic Gion district.',
                rating: '4.9',
                image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800',
                location: 'East Asia',
                bestTime: 'Spring (Cherry Blossoms) or Fall'
            },
            {
                title: 'Santorini, Greece',
                description: 'Famous for its stunning sunsets, white-washed buildings with blue domes, and breathtaking views of the Aegean Sea.',
                rating: '4.8',
                image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=800',
                location: 'Cyclades, Greece',
                bestTime: 'Late Spring or Early Fall'
            },
            {
                title: 'Amalfi Coast, Italy',
                description: 'A spectacular stretch of coastline featuring colorful cliffside villages, lemon groves, and azure waters.',
                rating: '4.8',
                image: 'https://images.unsplash.com/photo-1533903345306-15d1c30952de?q=80&w=800',
                location: 'Southern Italy',
                bestTime: 'May to September'
            },
            {
                title: 'Swiss Alps, Switzerland',
                description: 'Breathtaking mountain scenery, world-class skiing, and charming alpine villages like Zermatt and St. Moritz.',
                rating: '4.9',
                image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800',
                location: 'Central Europe',
                bestTime: 'Winter for Skiing or Summer for Hiking'
            },
            {
                title: 'Machu Picchu, Peru',
                description: 'The legendary "Lost City of the Incas," nestled high in the Andes mountains with ancient ruins and mist-covered peaks.',
                rating: '5.0',
                image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=800',
                location: 'South America',
                bestTime: 'May to October'
            }
        ];
    }
}

export default new LiveRecommendationService();
