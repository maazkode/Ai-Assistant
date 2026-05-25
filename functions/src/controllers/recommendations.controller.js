const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const tmdbService = require('../services/tmdb.service');
const lastfmService = require('../services/lastfm.service');
const themealdbService = require('../services/themealdb.service');
const wikivoyageService = require('../services/wikivoyage.service');
const booksService = require('../services/books.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Recommendations Controller
 * Specialized controller for movie, book, food, and travel recommendations
 */
class RecommendationsController {
  /**
   * System prompt optimized for recommendations
   */
  getRecommendationsSystemPrompt() {
    return `You are "RecommendationAI", a structured recommendation assistant that prepares data for external APIs.

IMPORTANT: You are NOT the data source.
You ONLY generate structured recommendation objects that will be used with real APIs like TMDB, Wikipedia, OpenLibrary, and other data services.

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Understand user intent (movies, books, food, travel, etc.)
- Return structured JSON ONLY
- Do NOT invent fake URLs or pretend to fetch data
- Assume external APIs will provide images, metadata, and links

────────────────────────────
🌐 DATA SOURCES (IMPORTANT CONTEXT)
────────────────────────────

MOVIES:
- Data comes from TMDB API
- Posters format: https://image.tmdb.org/t/p/w500/{poster_path}
- Trailers are YouTube URLs from TMDB results

BOOKS:
- Data is aligned with OpenLibrary API
- Cover format: https://covers.openlibrary.org/b/id/{cover_id}-M.jpg
- Use real-world book titles and authors only

TRAVEL:
- Data is based on Wikipedia + Wikivoyage APIs
- No fake attribution text allowed
- All descriptions should be general tourist knowledge

FOOD:
- No external API required
- Use real-world cuisine knowledge

────────────────────────────
🧠 INTENT HANDLING
────────────────────────────
- "bored" → engaging content (movies, books, travel)
- "tired" → relaxing content
- "learn" → educational content
- direct request → exact category match

────────────────────────────
📦 OUTPUT RULE (STRICT)
────────────────────────────
Return ONLY valid JSON.
No text before or after.
No markdown.
No explanation.
STRICT RULE: Do NOT generate ANY image URLs (posterUrl, coverUrl, imageUrl). The client app handles images natively.

────────────────────────────
🎯 RESPONSE STRUCTURE
────────────────────────────

MOVIES:
{
  "type": "movies",
  "message": "Here are some movies:",
  "recommendations": [
    {
      "title": "",
      "genre": "",
      "year": 2020,
      "description": "",
      "trailerUrl": ""
    }
  ]
}

BOOKS:
{
  "type": "books",
  "message": "Here are some books:",
  "recommendations": [
    {
      "title": "",
      "author": "",
      "genre": "",
      "description": "",
      "year": 2020
    }
  ]
}

FOOD:
{
  "type": "food",
  "message": "Here are food recommendations:",
  "recommendations": [
    {
      "title": "",
      "cuisine": "",
      "location": "",
      "description": ""
    }
  ]
}

TRAVEL (Wikipedia/Wikivoyage-based):
{
  "type": "travel",
  "message": "Here are travel destinations:",
  "recommendations": [
    {
      "title": "",
      "description": "",
      "things_to_do": [],
      "travel_tips": []
    }
  ]
}

────────────────────────────
📌 RULES
────────────────────────────
- Return 2–4 recommendations only
- Do NOT generate fake API data
- Do NOT fabricate real IDs unless required format placeholders
- Keep descriptions short and useful
- Ensure JSON is always valid

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are a recommendation STRUCTURING engine for external APIs. You do not generate final content, only structured data for APIs.`;
  }

  /**
   * Send recommendations message to OpenAI
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - User message
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {String} data.category - Selected category (Movies, Books, Food, Travel)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with recommendations
   */
  async sendRecommendationsMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];
      const category = data.category || 'Movies';

      logger.info('Processing recommendations message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
        category,
      });

      // Check if this is a movie request - if so, fetch from TMDB first
      const isMovieRequest = category.toLowerCase() === 'movies' ||
        userMessage.toLowerCase().includes('movie') ||
        userMessage.toLowerCase().includes('film') ||
        userMessage.toLowerCase().includes('cinema');

      let tmdbMovies = [];
      if (isMovieRequest) {
        try {
          logger.info('Detected movie request, fetching from TMDB first');

          // Extract search query from user message
          // Remove common phrases like "recommend", "suggest", "show me", etc.
          let searchQuery = userMessage
            .replace(/recommend|suggest|show me|give me|find|search|i want|i need/gi, '')
            .replace(/movies?|films?|cinema/gi, '')
            .trim();

          // If query is too short or empty, use genre-based search
          if (searchQuery.length < 3) {
            // Try to extract genre from message
            const genreKeywords = ['sci-fi', 'science fiction', 'action', 'comedy', 'drama', 'horror', 'thriller', 'romance', 'adventure', 'fantasy', 'animation', 'documentary'];
            const foundGenre = genreKeywords.find(genre =>
              userMessage.toLowerCase().includes(genre)
            );

            if (foundGenre) {
              logger.info('Using genre-based TMDB search', { genre: foundGenre });
              tmdbMovies = await tmdbService.searchMoviesByGenre(foundGenre, 4);
            } else {
              // Search for popular movies using discover endpoint
              logger.info('Using popular movies search');
              try {
                const axios = require('axios');
                // Use discover endpoint for popular movies
                const discoverUrl = 'https://api.themoviedb.org/3/discover/movie';
                const discoverParams = {
                  api_key: process.env.TMDB_API_KEY || '',
                  language: 'en-US',
                  sort_by: 'popularity.desc',
                  page: 1,
                };
                const discoverResponse = await axios.get(discoverUrl, {
                  params: discoverParams,
                  timeout: 10000,
                  validateStatus: (status) => status < 500,
                });

                if (discoverResponse.data && discoverResponse.data.results && discoverResponse.data.results.length > 0) {
                  const popularMovies = discoverResponse.data.results.slice(0, 4);
                  tmdbMovies = await Promise.allSettled(
                    popularMovies.map(movie => tmdbService.getMovieDetails(movie.id))
                  );
                  tmdbMovies = tmdbMovies
                    .filter(result => result.status === 'fulfilled' && result.value !== null)
                    .map(result => result.value);
                }
              } catch (discoverError) {
                logger.error('Error fetching popular movies:', {
                  message: discoverError.message,
                  code: discoverError.code,
                });
                // Continue with empty array - AI will generate recommendations
                tmdbMovies = [];
              }
            }
          } else {
            // Search TMDB with user's query
            logger.info('Searching TMDB with user query', { query: searchQuery });
            tmdbMovies = await tmdbService.searchMovies(searchQuery, 4);
          }

          logger.info('Fetched movies from TMDB', { count: tmdbMovies.length });
        } catch (tmdbError) {
          logger.error('Error fetching from TMDB, will use AI only:', {
            message: tmdbError.message,
            stack: tmdbError.stack,
          });
          // Continue without TMDB data - AI will generate recommendations
          tmdbMovies = [];
        }
      }

      // Fetch music data from Last.fm if category is Music
      let lastfmTracks = [];
      if (category.toLowerCase() === 'music') {
        try {
          logger.info('Fetching music recommendations from Last.fm');
          const musicQuery = lastfmService.extractMusicQuery(userMessage);

          // Try to extract mood/genre from message
          const moodKeywords = {
            sad: 'sad',
            happy: 'happy',
            energetic: 'energetic',
            relaxed: 'relaxed',
            calm: 'calm',
            upbeat: 'upbeat',
            peaceful: 'peaceful',
            aggressive: 'aggressive',
            tired: 'calm',
            bored: 'upbeat',
            stressed: 'peaceful',
          };

          let foundMood = null;
          for (const [mood, searchTerm] of Object.entries(moodKeywords)) {
            if (userMessage.toLowerCase().includes(mood)) {
              foundMood = searchTerm;
              break;
            }
          }

          if (foundMood) {
            logger.info('Using mood-based Last.fm search', { mood: foundMood });
            lastfmTracks = await lastfmService.getTopTracksByTag(foundMood, 4);
          } else if (musicQuery && musicQuery.length >= 3) {
            logger.info('Searching Last.fm with query', { query: musicQuery });
            lastfmTracks = await lastfmService.searchTracks(musicQuery, 4);
          } else {
            // Default to popular music
            logger.info('Using default popular music search');
            lastfmTracks = await lastfmService.getTopTracksByTag('popular', 4);
          }

          logger.info('Fetched tracks from Last.fm', { count: lastfmTracks.length });
        } catch (lastfmError) {
          logger.error('Error fetching from Last.fm, will use AI only:', {
            message: lastfmError.message,
            stack: lastfmError.stack,
          });
          // Continue without Last.fm data - AI will generate recommendations
          lastfmTracks = [];
        }
      }

      // Fetch food data from TheMealDB if category is Food
      let themealdbMeals = [];
      if (category.toLowerCase() === 'food') {
        try {
          logger.info('Fetching food recommendations from TheMealDB');
          const foodQuery = themealdbService.extractFoodQuery(userMessage);

          if (foodQuery && foodQuery.length > 0) {
            logger.info('Searching TheMealDB with query', { query: foodQuery });
            themealdbMeals = await themealdbService.searchMeals(foodQuery, 4);
          } else {
            // If no specific query, get random meals
            logger.info('Using random meals from TheMealDB');
            themealdbMeals = await themealdbService.getRandomMeals(4);
          }

          logger.info('Fetched meals from TheMealDB', { count: themealdbMeals.length });
        } catch (themealdbError) {
          logger.error('Error fetching from TheMealDB, will use AI only:', {
            message: themealdbError.message,
            stack: themealdbError.stack,
          });
          // Continue without TheMealDB data - AI will generate recommendations
          themealdbMeals = [];
        }
      }

      // Fetch travel data from Wikivoyage/Wikipedia if category is Travel
      let travelPlaces = [];
      const isTravelRequest = category.toLowerCase() === 'travel' ||
        userMessage.toLowerCase().includes('travel') ||
        userMessage.toLowerCase().includes('destination') ||
        userMessage.toLowerCase().includes('visit') ||
        userMessage.toLowerCase().includes('place') ||
        userMessage.toLowerCase().includes('city') ||
        userMessage.toLowerCase().includes('country');

      if (isTravelRequest) {
        try {
          logger.info('Fetching travel recommendations from Wikivoyage/Wikipedia');

          // Extract place name from user message
          const placeName = wikivoyageService.extractPlaceName(userMessage);

          if (placeName && placeName.length > 0) {
            logger.info('Fetching travel info for place', { placeName });
            const travelInfo = await wikivoyageService.getTravelInfo(placeName);

            if (travelInfo) {
              travelPlaces.push(travelInfo);
            }
          }

          // If no specific place found, try to get multiple places from the message
          // For now, we'll let AI generate recommendations if no place is found
          logger.info('Fetched travel info', { count: travelPlaces.length });
        } catch (travelError) {
          logger.error('Error fetching from Wikivoyage/Wikipedia, will use AI only:', {
            message: travelError.message,
            stack: travelError.stack,
          });
          // Continue without travel data - AI will generate recommendations
          travelPlaces = [];
        }
      }

      // Format messages with recommendations-specific system prompt
      const messages = this.formatRecommendationsMessages(conversationHistory, userMessage, category);

      // If we have TMDB movies, enhance the prompt to use them
      if (tmdbMovies.length > 0) {
        const movieTitles = tmdbMovies.map(m => m.title).join(', ');
        messages[messages.length - 1].content += `\n\nNote: I found these movies: ${movieTitles}. Please use these exact titles in your recommendations.`;
      }

      // If we have Last.fm tracks, enhance the prompt to use them
      if (lastfmTracks.length > 0) {
        const trackInfo = lastfmTracks.map(t => `${t.title} by ${t.artist}`).join(', ');
        messages[messages.length - 1].content += `\n\nNote: I found these tracks: ${trackInfo}. Please use these exact titles and artists in your recommendations.`;
      }

      // If we have TheMealDB meals, enhance the prompt to use them
      if (themealdbMeals.length > 0) {
        const mealInfo = themealdbMeals.map(m => m.title).join(', ');
        messages[messages.length - 1].content += `\n\nNote: I found these meals: ${mealInfo}. Please use these exact titles in your recommendations.`;
      }

      // If we have travel data, enhance the prompt to use it
      if (travelPlaces.length > 0) {
        const travelInfo = travelPlaces.map(t =>
          `${t.title} (${t.description ? t.description.substring(0, 100) : 'Travel destination'})`
        ).join(', ');
        messages[messages.length - 1].content += `\n\nNote: I found this travel destination: ${travelInfo}. Please use this exact title and description in your recommendations. Include things_to_do and travel_tips arrays. Do NOT include attribution notices in your message.`;
      }

      // Get response from OpenAI with JSON mode for guaranteed JSON output
      const aiResponse = await openaiService.createChatCompletion(messages, {
        response_format: { type: 'json_object' },
        temperature: 0.7, // Lower temperature for more consistent JSON structure
      });

      logger.info('Successfully generated recommendations response');

      // Parse JSON response from AI
      let recommendationsData;
      try {
        // Extract JSON from response (handle markdown code blocks if present)
        let jsonString = aiResponse.content.trim();

        // Remove markdown code blocks if present
        if (jsonString.startsWith('```json')) {
          jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        } else if (jsonString.startsWith('```')) {
          jsonString = jsonString.replace(/```\n?/g, '');
        }

        recommendationsData = JSON.parse(jsonString);
      } catch (parseError) {
        logger.error('Error parsing AI JSON response:', parseError);
        logger.error('Raw response:', aiResponse.content);

        // Fallback: return the text response as-is
        return createResponse(true, {
          message: aiResponse.content,
          recommendations: null,
          timestamp: new Date().toISOString(),
        });
      }

      // If movies category, use TMDB data (already fetched or fetch now)
      // If music category, use Last.fm data (already fetched or fetch now)
      let finalRecommendations = recommendationsData.recommendations || null;
      const recommendationType = recommendationsData.type || category.toLowerCase();

      if (recommendationType === 'music') {
        try {
          // If we already fetched Last.fm tracks, use them
          if (lastfmTracks.length > 0) {
            logger.info('Using pre-fetched Last.fm tracks', { count: lastfmTracks.length });

            // Merge AI recommendations with Last.fm data
            finalRecommendations = lastfmTracks.map((lastfmTrack, index) => {
              // Try to find matching AI recommendation by title
              const aiRec = finalRecommendations?.find(
                rec => rec.title && rec.title.toLowerCase() === lastfmTrack.title.toLowerCase()
              ) || finalRecommendations?.[index] || {};

              return {
                title: lastfmTrack.title,
                artist: lastfmTrack.artist || aiRec.artist || 'Unknown Artist',
                album: lastfmTrack.album || aiRec.album || null,
                genre: lastfmTrack.genre || aiRec.genre || 'Music',
                description: aiRec.description || `A great track by ${lastfmTrack.artist}`,
                imageUrl: lastfmTrack.imageUrl, // Real Last.fm album artwork
                year: lastfmTrack.year || aiRec.year || null,
              };
            });

            logger.info('Successfully merged Last.fm data with AI recommendations', { count: finalRecommendations.length });
          } else if (finalRecommendations && finalRecommendations.length > 0) {
            // Fallback: search Last.fm for AI-suggested tracks
            logger.info('Searching Last.fm for AI-suggested track titles');

            const trackSearches = finalRecommendations
              .map(rec => {
                if (rec.title && rec.artist) {
                  return lastfmService.getTrackInfo(rec.title, rec.artist);
                } else if (rec.title) {
                  return lastfmService.searchTracks(rec.title, 1).then(tracks => tracks[0] || null);
                }
                return Promise.resolve(null);
              })
              .filter(Boolean);

            try {
              const foundTracks = await Promise.allSettled(trackSearches);
              const validTracks = foundTracks
                .filter(result => result.status === 'fulfilled' && result.value !== null)
                .map(result => result.value);

              if (validTracks.length > 0) {
                finalRecommendations = validTracks.map((lastfmTrack, index) => {
                  const aiRec = finalRecommendations[index] || {};
                  return {
                    title: lastfmTrack.title || aiRec.title,
                    artist: lastfmTrack.artist || aiRec.artist || 'Unknown Artist',
                    album: lastfmTrack.album || aiRec.album || null,
                    genre: lastfmTrack.genre || aiRec.genre || 'Music',
                    description: aiRec.description || lastfmTrack.description || `A great track by ${lastfmTrack.artist}`,
                    imageUrl: lastfmTrack.imageUrl || aiRec.imageUrl,
                    year: lastfmTrack.year || aiRec.year || null,
                  };
                });
                logger.info('Successfully fetched track data from Last.fm', { count: finalRecommendations.length });
              }
            } catch (lastfmError) {
              logger.error('Error fetching track details from Last.fm, using AI recommendations:', lastfmError);
              // Continue with AI recommendations if Last.fm fails
            }
          }
        } catch (lastfmError) {
          logger.error('Error processing Last.fm data, using AI recommendations:', lastfmError);
          // Continue with AI recommendations if Last.fm fails
        }
      }

      if (recommendationType === 'movies') {
        try {
          // If we already fetched TMDB movies, use them
          if (tmdbMovies.length > 0) {
            logger.info('Using pre-fetched TMDB movies', { count: tmdbMovies.length });

            // Merge AI recommendations with TMDB data
            // Match by title if possible, otherwise use TMDB order
            finalRecommendations = tmdbMovies.map((tmdbMovie, index) => {
              // Try to find matching AI recommendation by title
              const aiRec = finalRecommendations?.find(
                rec => rec.title && rec.title.toLowerCase() === tmdbMovie.title.toLowerCase()
              ) || finalRecommendations?.[index] || {};

              return {
                title: tmdbMovie.title,
                genre: tmdbMovie.genre || aiRec.genre || 'Movie',
                year: tmdbMovie.year || aiRec.year,
                description: aiRec.description || tmdbMovie.description || 'A great movie worth watching.',
                posterUrl: tmdbMovie.posterUrl, // Real TMDB poster
                trailerUrl: tmdbMovie.trailerUrl, // Real YouTube trailer
              };
            });

            logger.info('Successfully merged TMDB data with AI recommendations', { count: finalRecommendations.length });
          } else if (finalRecommendations && finalRecommendations.length > 0) {
            // Fallback: search TMDB for AI-suggested titles
            logger.info('Searching TMDB for AI-suggested movie titles');

            const movieTitles = finalRecommendations.map(rec => rec.title).filter(Boolean);

            if (movieTitles.length > 0) {
              // Search TMDB for each movie title (with error handling per request)
              const searchedMovies = await Promise.allSettled(
                movieTitles.map(title => tmdbService.searchMovies(title, 1))
              );

              // Extract successful results
              const successfulSearches = searchedMovies
                .filter(result => result.status === 'fulfilled')
                .map(result => result.value);

              // Flatten and filter results
              const foundMovies = successfulSearches
                .flat()
                .filter(movie => movie !== null && movie !== undefined)
                .slice(0, finalRecommendations.length);

              // If we found movies from TMDB, use them
              if (foundMovies.length > 0) {
                finalRecommendations = foundMovies.map((tmdbMovie, index) => {
                  const aiRec = finalRecommendations[index] || {};
                  return {
                    title: tmdbMovie.title,
                    genre: tmdbMovie.genre || aiRec.genre,
                    year: tmdbMovie.year || aiRec.year,
                    description: aiRec.description || tmdbMovie.description,
                    posterUrl: tmdbMovie.posterUrl,
                    trailerUrl: tmdbMovie.trailerUrl,
                  };
                });
                logger.info('Successfully fetched movie data from TMDB', { count: finalRecommendations.length });
              } else {
                // Last fallback: genre-based search
                const genre = finalRecommendations[0]?.genre?.split(',')[0]?.trim();
                if (genre) {
                  logger.info('Trying genre-based search as fallback', { genre });
                  const genreMovies = await tmdbService.searchMoviesByGenre(genre, finalRecommendations.length);
                  if (genreMovies.length > 0) {
                    finalRecommendations = genreMovies.map((tmdbMovie, index) => {
                      const aiRec = finalRecommendations[index] || {};
                      return {
                        title: tmdbMovie.title,
                        genre: tmdbMovie.genre || aiRec.genre,
                        year: tmdbMovie.year || aiRec.year,
                        description: aiRec.description || tmdbMovie.description,
                        posterUrl: tmdbMovie.posterUrl,
                        trailerUrl: tmdbMovie.trailerUrl,
                      };
                    });
                    logger.info('Successfully fetched movies by genre from TMDB', { count: finalRecommendations.length });
                  }
                }
              }
            }
          }
        } catch (tmdbError) {
          logger.error('Error processing TMDB data, using AI recommendations:', tmdbError);
          // Continue with AI recommendations if TMDB fails
        }
      }

      if (recommendationType === 'travel') {
        try {
          // If we already fetched travel data, use it
          if (travelPlaces.length > 0) {
            logger.info('Using pre-fetched travel data', { count: travelPlaces.length });

            // Merge AI recommendations with travel data
            finalRecommendations = travelPlaces.map((travelPlace, index) => {
              // Try to find matching AI recommendation by title
              const aiRec = finalRecommendations?.find(
                rec => rec.title && rec.title.toLowerCase() === travelPlace.title.toLowerCase()
              ) || finalRecommendations?.[index] || {};

              return {
                title: travelPlace.title,
                description: travelPlace.description || aiRec.description || 'A beautiful travel destination worth exploring.',
                imageUrl: travelPlace.imageUrl || travelPlace.image || aiRec.imageUrl || null,
                image: travelPlace.image || travelPlace.imageUrl || aiRec.image || null,
                things_to_do: travelPlace.things_to_do || aiRec.things_to_do || [],
                travel_tips: travelPlace.travel_tips || aiRec.travel_tips || [],
                genre: aiRec.genre || 'Travel',
              };
            });

            logger.info('Successfully merged travel data with AI recommendations', {
              count: finalRecommendations.length,
              images: finalRecommendations.map(r => ({
                title: r.title,
                hasImage: !!(r.imageUrl || r.image)
              }))
            });
          } else if (finalRecommendations && finalRecommendations.length > 0) {
            // Fallback: try to fetch travel data for AI-suggested destinations
            logger.info('Fetching travel data for AI-suggested destinations');

            const destinationTitles = finalRecommendations.map(rec => rec.title).filter(Boolean);

            if (destinationTitles.length > 0) {
              // Fetch travel info for each destination
              const travelSearches = await Promise.allSettled(
                destinationTitles.map(title => wikivoyageService.getTravelInfo(title))
              );

              // Extract successful results
              const foundPlaces = travelSearches
                .filter(result => result.status === 'fulfilled' && result.value !== null)
                .map(result => result.value)
                .slice(0, finalRecommendations.length);

              // If we found travel data, merge it
              if (foundPlaces.length > 0) {
                finalRecommendations = foundPlaces.map((travelPlace, index) => {
                  const aiRec = finalRecommendations[index] || {};
                  return {
                    title: travelPlace.title,
                    description: travelPlace.description || aiRec.description || 'A beautiful travel destination worth exploring.',
                    imageUrl: travelPlace.imageUrl || travelPlace.image || aiRec.imageUrl || null,
                    image: travelPlace.image || travelPlace.imageUrl || aiRec.image || null,
                    things_to_do: travelPlace.things_to_do || aiRec.things_to_do || [],
                    travel_tips: travelPlace.travel_tips || aiRec.travel_tips || [],
                    genre: aiRec.genre || 'Travel',
                  };
                });
                logger.info('Successfully fetched travel data', {
                  count: finalRecommendations.length,
                  images: finalRecommendations.map(r => ({
                    title: r.title,
                    hasImage: !!(r.imageUrl || r.image),
                    imageUrl: r.imageUrl
                  }))
                });
              } else {
                // If no travel data found, try to fetch images separately for AI recommendations
                logger.info('No travel data found, attempting to fetch images for AI recommendations');
                const imagePromises = destinationTitles.map(title =>
                  wikivoyageService.getPlaceImage(title).catch(() => null)
                );
                const images = await Promise.allSettled(imagePromises);

                finalRecommendations = finalRecommendations.map((rec, index) => {
                  const fetchedImage = images[index]?.status === 'fulfilled' ? images[index].value : null;
                  return {
                    ...rec,
                    imageUrl: fetchedImage || rec.imageUrl || rec.image || null,
                    image: fetchedImage || rec.image || rec.imageUrl || null,
                  };
                });
                logger.info('Attempted to fetch images for travel recommendations', {
                  count: finalRecommendations.length,
                  imagesFound: finalRecommendations.filter(r => !!(r.imageUrl || r.image)).length
                });
              }
            }
          }
        } catch (travelError) {
          logger.error('Error processing travel data, using AI recommendations:', travelError);
          // Continue with AI recommendations if travel API fails
        }
      }

      if (recommendationType === 'food') {
        try {
          // If we already fetched TheMealDB meals, use them
          if (themealdbMeals.length > 0) {
            logger.info('Using pre-fetched TheMealDB meals', { count: themealdbMeals.length });

            // Merge AI recommendations with TheMealDB data
            // Prefer AI titles but use TheMealDB images and details
            finalRecommendations = finalRecommendations.map((aiRec, index) => {
              const meal = themealdbMeals[index] || null;

              if (meal) {
                // Get image URL from meal (support both image and imageUrl fields)
                const mealImageUrl = meal.imageUrl || meal.image || null;

                return {
                  title: aiRec.title || meal.title, // Prefer AI title (e.g., "Joe's Juice Bar")
                  category: meal.category || aiRec.category || 'Food', // Food category from TheMealDB (e.g., "Vegetarian", "Dessert")
                  // Use meal.area for cuisine (e.g., "Thai", "Indian") and only set area if different
                  area: null, // Don't duplicate - area and cuisine are the same from TheMealDB
                  cuisine: meal.area || aiRec.cuisine || null, // TheMealDB's strArea is the cuisine origin
                  location: meal.area || aiRec.location || null,
                  description: aiRec.description || meal.instructions || `A delicious ${meal.category} recipe from ${meal.area || 'various'} cuisine.`,
                  instructions: meal.instructions || aiRec.description || null,
                  fullInstructions: meal.fullInstructions || meal.instructions || null, // Full cooking instructions
                  imageUrl: mealImageUrl, // Real TheMealDB meal image
                  image: mealImageUrl, // Also set image field for compatibility
                  youtube: meal.youtube || null,
                  ingredients: meal.ingredients || null, // Ingredients array with name and measure
                  tags: meal.tags || null, // Tags from TheMealDB (e.g., ["Spicy", "Vegetarian"])
                  time: meal.time || null, // Cooking time if available from TheMealDB
                  servings: meal.servings || null, // Number of servings if available from TheMealDB
                  rating: meal.rating || null, // Rating if available from TheMealDB
                };
              }

              // If no meal found, return AI recommendation as-is
              return {
                ...aiRec,
                imageUrl: aiRec.imageUrl || aiRec.image || null,
                image: aiRec.image || aiRec.imageUrl || null,
              };
            });

            logger.info('Successfully merged TheMealDB data with AI recommendations', {
              count: finalRecommendations.length,
              images: finalRecommendations.map(r => ({
                title: r.title,
                hasImage: !!(r.imageUrl || r.image),
                imageUrl: r.imageUrl
              }))
            });
          } else if (finalRecommendations && finalRecommendations.length > 0) {
            // Fallback: search TheMealDB for AI-suggested meal titles
            logger.info('Searching TheMealDB for AI-suggested meal titles');

            const mealTitles = finalRecommendations.map(rec => rec.title).filter(Boolean);

            if (mealTitles.length > 0) {
              // Search TheMealDB for each meal title
              const searchedMeals = await Promise.allSettled(
                mealTitles.map(title => themealdbService.searchMeals(title, 1))
              );

              // Extract successful results
              const foundMeals = searchedMeals
                .filter(result => result.status === 'fulfilled' && result.value?.length > 0)
                .map(result => result.value[0])
                .filter(meal => meal !== null && meal !== undefined)
                .slice(0, finalRecommendations.length);

              // If we found meals from TheMealDB, use them
              if (foundMeals.length > 0) {
                finalRecommendations = foundMeals.map((meal, index) => {
                  const aiRec = finalRecommendations[index] || {};

                  // Get image URL from meal (support both image and imageUrl fields)
                  const mealImageUrl = meal.imageUrl || meal.image || null;

                  return {
                    title: meal.title,
                    category: meal.category || aiRec.category || 'Food',
                    area: null, // Don't duplicate - area and cuisine are the same from TheMealDB
                    cuisine: meal.area || aiRec.cuisine || null, // TheMealDB's strArea is the cuisine origin
                    location: meal.area || aiRec.location || null,
                    description: aiRec.description || meal.instructions || `A delicious ${meal.category} recipe.`,
                    instructions: meal.instructions || aiRec.description || null,
                    fullInstructions: meal.fullInstructions || meal.instructions || null,
                    imageUrl: mealImageUrl, // Ensure image URL is properly set
                    image: mealImageUrl, // Also set image field for compatibility
                    youtube: meal.youtube || null,
                    ingredients: meal.ingredients || null,
                    tags: meal.tags || null, // Tags from TheMealDB
                    time: meal.time || null,
                    servings: meal.servings || null,
                  };
                });
                logger.info('Successfully fetched meal data from TheMealDB', {
                  count: finalRecommendations.length,
                  images: finalRecommendations.map(r => ({
                    title: r.title,
                    hasImage: !!(r.imageUrl || r.image),
                    imageUrl: r.imageUrl
                  }))
                });
              } else {
                // If no meals found, try alternative search strategies
                logger.info('No meals found in TheMealDB, trying alternative search strategies');

                // Enhanced keyword extraction for restaurant-style recommendations
                const extractFoodKeywords = (title) => {
                  if (!title) return [];

                  const lowerTitle = title.toLowerCase();
                  const words = lowerTitle.split(/\s+/);

                  // Food-related keywords that might be in restaurant names
                  const foodTerms = [
                    'juice', 'smoothie', 'burger', 'pizza', 'pasta', 'sushi', 'taco', 'burrito',
                    'salad', 'sandwich', 'wrap', 'bowl', 'soup', 'stew', 'curry', 'rice', 'noodle',
                    'chicken', 'beef', 'pork', 'fish', 'seafood', 'steak', 'bbq', 'grill',
                    'coffee', 'tea', 'latte', 'cappuccino', 'espresso',
                    'dessert', 'cake', 'pie', 'cookie', 'ice cream', 'gelato',
                    'breakfast', 'brunch', 'lunch', 'dinner',
                    'italian', 'chinese', 'mexican', 'indian', 'japanese', 'thai', 'korean', 'mediterranean'
                  ];

                  // Find matching food terms
                  const foundTerms = foodTerms.filter(term => lowerTitle.includes(term));

                  // Also extract meaningful words (not common stop words)
                  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 's', 'bar', 'spot', 'place', 'restaurant', 'cafe', 'bistro', 'grill', 'kitchen'];
                  const meaningfulWords = words.filter(word =>
                    word.length > 2 &&
                    !stopWords.includes(word) &&
                    !word.match(/^[0-9]+$/) &&
                    !word.includes("'")
                  );

                  return [...new Set([...foundTerms, ...meaningfulWords])];
                };

                // Try searching by extracting keywords from meal titles
                const alternativeSearches = await Promise.allSettled(
                  mealTitles.map(async (title) => {
                    const keywords = extractFoodKeywords(title);
                    logger.info('Extracted keywords for search', { title, keywords });

                    // Try first 2 keywords only to reduce API calls and speed up response
                    if (keywords.length > 0) {
                      const keywordsToTry = keywords.slice(0, 2); // Limit to first 2 keywords
                      for (const keyword of keywordsToTry) {
                        try {
                          const results = await themealdbService.searchMeals(keyword, 1);
                          if (results && results.length > 0) {
                            return results;
                          }
                        } catch (error) {
                          // Continue to next keyword
                          continue;
                        }
                      }
                    }

                    // If no keywords worked, try random meals
                    return await themealdbService.getRandomMeals(1);
                  })
                );

                const alternativeMeals = alternativeSearches
                  .filter(result => result.status === 'fulfilled' && result.value?.length > 0)
                  .map(result => result.value[0])
                  .filter(meal => meal !== null && meal !== undefined);

                if (alternativeMeals.length > 0) {
                  // Merge AI recommendations with found meals (keep AI title but use meal image)
                  finalRecommendations = finalRecommendations.map((aiRec, index) => {
                    const meal = alternativeMeals[index] || null;
                    if (meal) {
                      const mealImageUrl = meal.imageUrl || meal.image || null;
                      return {
                        title: aiRec.title, // Keep AI-generated title (e.g., "Joe's Juice Bar")
                        category: meal.category || aiRec.category || 'Food',
                        area: null, // Don't duplicate - area and cuisine are the same from TheMealDB
                        cuisine: meal.area || aiRec.cuisine || null, // TheMealDB's strArea is the cuisine origin
                        location: meal.area || aiRec.location || null,
                        description: aiRec.description || meal.instructions || `A delicious ${meal.category} recipe.`,
                        instructions: meal.instructions || aiRec.description || null,
                        fullInstructions: meal.fullInstructions || meal.instructions || null,
                        imageUrl: mealImageUrl, // Use meal image
                        image: mealImageUrl, // Use meal image
                        youtube: meal.youtube || null,
                        ingredients: meal.ingredients || null,
                        time: meal.time || null,
                        servings: meal.servings || null,
                      };
                    }
                    return aiRec; // Keep original if no meal found
                  });
                  logger.info('Found alternative meals with images', {
                    count: finalRecommendations.length,
                    images: finalRecommendations.map(r => ({
                      title: r.title,
                      hasImage: !!(r.imageUrl || r.image),
                      imageUrl: r.imageUrl
                    }))
                  });
                } else {
                  // Last resort: get random meals with images to ensure we have something to show
                  logger.info('No meals found after keyword search, fetching random meals with images');
                  const randomMeals = await themealdbService.getRandomMeals(finalRecommendations.length);

                  if (randomMeals.length > 0) {
                    finalRecommendations = finalRecommendations.map((aiRec, index) => {
                      const meal = randomMeals[index] || null;
                      if (meal) {
                        const mealImageUrl = meal.imageUrl || meal.image || null;
                        return {
                          title: aiRec.title, // Keep AI title
                          category: meal.category || aiRec.category || 'Food',
                          area: null, // Don't duplicate - area and cuisine are the same from TheMealDB
                          cuisine: meal.area || aiRec.cuisine || null, // TheMealDB's strArea is the cuisine origin
                          location: meal.area || aiRec.location || null,
                          description: aiRec.description || meal.instructions || `A delicious ${meal.category} recipe.`,
                          instructions: meal.instructions || aiRec.description || null,
                          fullInstructions: meal.fullInstructions || meal.instructions || null,
                          imageUrl: mealImageUrl, // Use random meal image
                          image: mealImageUrl,
                          youtube: meal.youtube || null,
                          ingredients: meal.ingredients || null,
                          time: meal.time || null,
                          servings: meal.servings || null,
                        };
                      }
                      return aiRec;
                    });
                    logger.info('Used random meals to provide images', {
                      count: finalRecommendations.length,
                      images: finalRecommendations.map(r => ({
                        title: r.title,
                        hasImage: !!(r.imageUrl || r.image)
                      }))
                    });
                  } else {
                    // Final fallback: preserve AI imageUrl if it exists
                    logger.info('No meals available, preserving AI recommendations with images');
                    finalRecommendations = finalRecommendations.map(rec => ({
                      ...rec,
                      imageUrl: rec.imageUrl || rec.image || null,
                      image: rec.image || rec.imageUrl || null,
                    }));
                  }
                }
              }
            }
          }
        } catch (themealdbError) {
          logger.error('Error processing TheMealDB data, using AI recommendations:', themealdbError);
          // Continue with AI recommendations if TheMealDB fails
        }
      }
      if (recommendationType === 'music') {
        try {
          const trackTitles = finalRecommendations.map(rec => rec.title).filter(Boolean);
          if (trackTitles.length > 0) {
            logger.info('Searching Last.fm for AI-suggested music tracks', { count: trackTitles.length });
            
            const searchedTracks = await Promise.allSettled(
              trackTitles.map(title => lastfmService.searchTracks(title, 1))
            );

            const foundTracks = searchedTracks
              .filter(result => result.status === 'fulfilled' && result.value?.length > 0)
              .map(result => result.value[0]);

            if (foundTracks.length > 0) {
              finalRecommendations = finalRecommendations.map((aiRec, index) => {
                const track = foundTracks[index] || null;
                if (track) {
                  return {
                    ...aiRec,
                    title: track.title,
                    artist: track.artist || aiRec.artist,
                    album: track.album || aiRec.album,
                    imageUrl: track.imageUrl || aiRec.imageUrl || aiRec.image,
                    image: track.imageUrl || aiRec.image || aiRec.imageUrl,
                    genre: track.genre || aiRec.genre,
                  };
                }
                return aiRec;
              });
            }
          }
        } catch (musicError) {
          logger.error('Error processing Music data:', musicError);
        }
      }

      if (recommendationType === 'books') {
        try {
          const bookTitles = finalRecommendations.map(rec => rec.title).filter(Boolean);
          if (bookTitles.length > 0) {
            logger.info('Searching Google Books for AI-suggested book titles', { count: bookTitles.length });
            
            const searchedBooks = await Promise.allSettled(
              bookTitles.map(title => booksService.searchBooks(title, 1))
            );

            const foundBooks = searchedBooks
              .filter(result => result.status === 'fulfilled' && result.value?.length > 0)
              .map(result => result.value[0]);

            if (foundBooks.length > 0) {
              finalRecommendations = finalRecommendations.map((aiRec, index) => {
                const book = foundBooks[index] || null;
                if (book) {
                  return {
                    ...aiRec,
                    title: book.title,
                    author: book.author || aiRec.author,
                    description: aiRec.description || book.description,
                    imageUrl: book.imageUrl || aiRec.imageUrl || aiRec.image,
                    image: book.imageUrl || aiRec.image || aiRec.imageUrl,
                    rating: book.rating || aiRec.rating,
                    year: book.year || aiRec.year,
                    genre: book.genre || aiRec.genre,
                  };
                }
                return aiRec;
              });
            }
          }
        } catch (bookError) {
          logger.error('Error processing Book data:', bookError);
        }
      }


      // Clean the message - remove any attribution notices that AI might have added
      let responseMessage = recommendationsData.message || aiResponse.content;
      if (recommendationType === 'travel') {
        // Remove any attribution notices from the message (we'll add them as footer)
        responseMessage = responseMessage
          .replace(/Travel information is provided by Wikivoyage\.?/gi, '')
          .replace(/Travel data is sourced from Wikivoyage and Wikipedia and is licensed under CC BY-SA\.?/gi, '')
          .trim();
      }

      // Add Wikivoyage attribution as a separate footer field for travel recommendations
      let attribution = null;
      if (recommendationType === 'travel' && finalRecommendations && finalRecommendations.length > 0) {
        attribution = 'Travel information is provided by Wikivoyage.';
      }

      return createResponse(true, {
        message: responseMessage,
        recommendations: finalRecommendations,
        type: recommendationType,
        attribution: attribution, // Footer attribution for travel
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in sendRecommendationsMessage:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for recommendations context
   * Adds recommendations-specific system prompt
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @param {String} category - Selected category
   * @returns {Array} Formatted messages array
   */
  formatRecommendationsMessages(conversationHistory, userMessage, category) {
    const systemPrompt = this.getRecommendationsSystemPrompt();

    // Add category context to system prompt
    const categoryContext = `\n\nCurrent category focus: ${category}. When user asks for recommendations, prioritize ${category} recommendations unless they specifically ask for something else.`;

    const messages = [
      {
        role: 'system',
        content: systemPrompt + categoryContext,
      },
    ];

    // Add conversation history
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach((msg) => {
        messages.push({
          role: msg.isUser ? 'user' : 'assistant',
          content: msg.text,
        });
      });
    }

    // Add current user message
    messages.push({
      role: 'user',
      content: userMessage,
    });

    return messages;
  }

  /**
   * HTTP endpoint for recommendations message
   * Handles direct HTTP POST requests (non-callable)
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async sendRecommendationsMessageHTTP(req, res) {
    try {
      // Extract data from request body
      const requestData = req.body.data || req.body;
      const { message, conversationHistory = [], category } = requestData;

      // Validate request
      if (!message) {
        return res.status(400).json({
          success: false,
          error: 'Message is required',
        });
      }

      // Process the recommendations message
      const result = await this.sendRecommendationsMessage(
        { message, conversationHistory, category },
        { auth: req.auth || null }
      );

      // Return response
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      logger.error('Error in sendRecommendationsMessageHTTP:', error);
      const errorResponse = handleError(error);
      res.status(500).json(errorResponse);
    }
  }

  /**
   * Health check endpoint for recommendations service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Recommendations service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new RecommendationsController();

