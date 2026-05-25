const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * TMDB (The Movie Database) Service
 * Handles TMDB API interactions for finding movies, posters, and trailers
 */
class TMDBService {
  constructor() {
    this.API_KEY = process.env.TMDB_API_KEY || '';
    this.BASE_URL = 'https://api.themoviedb.org/3';
    this.IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  }

  /**
   * Search for movies by query
   * @param {String} query - Search query (movie title, genre, etc.)
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of movie objects with full details
   */
  async searchMovies(query, maxResults = 4) {
    try {
      if (!this.API_KEY) {
        logger.warn('TMDB_API_KEY is not set; skipping movie search');
        return [];
      }

      logger.info('Searching TMDB for movies', { query, maxResults });

      if (!query || query.trim().length === 0) {
        logger.warn('Empty query provided to searchMovies');
        return [];
      }

      const url = `${this.BASE_URL}/search/movie`;
      const params = {
        api_key: this.API_KEY,
        query: query.trim(),
        language: 'en-US',
        page: 1,
      };

      const response = await axios.get(url, { 
        params,
        timeout: 10000, // 10 second timeout
        validateStatus: (status) => status < 500, // Accept 4xx as valid responses
      });

      if (!response.data || !response.data.results) {
        logger.warn('TMDB API returned invalid response structure', { 
          status: response.status,
          data: response.data 
        });
        return [];
      }

      if (response.data.results.length === 0) {
        logger.info('No movies found for query', { query });
        return [];
      }

      const movies = response.data.results.slice(0, maxResults);

      // Fetch full details and trailers for each movie
      const movieDetails = await Promise.all(
        movies.map(movie => this.getMovieDetails(movie.id))
      );

      logger.info('Successfully fetched TMDB movies', { count: movieDetails.length });
      return movieDetails.filter(movie => movie !== null);
    } catch (error) {
      logger.error('Error searching TMDB:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
      return [];
    }
  }

  /**
   * Get full movie details including poster and trailer
   * @param {Number} movieId - TMDB movie ID
   * @returns {Promise<Object|null>} Movie object with all details
   */
  async getMovieDetails(movieId) {
    try {
      if (!this.API_KEY) {
        return null;
      }

      if (!movieId) {
        logger.warn('Invalid movieId provided to getMovieDetails');
        return null;
      }

      // Fetch movie details and videos in parallel
      const [movieResponse, videosResponse] = await Promise.all([
        axios.get(`${this.BASE_URL}/movie/${movieId}`, {
          params: { api_key: this.API_KEY, language: 'en-US' },
          timeout: 10000,
          validateStatus: (status) => status < 500,
        }),
        axios.get(`${this.BASE_URL}/movie/${movieId}/videos`, {
          params: { api_key: this.API_KEY, language: 'en-US' },
          timeout: 10000,
          validateStatus: (status) => status < 500,
        })
      ]);

      if (!movieResponse.data) {
        logger.warn(`No movie data returned for ID ${movieId}`);
        return null;
      }

      const movie = movieResponse.data;
      const videos = videosResponse.data?.results || [];

      // Find trailer (prefer official trailer, fallback to first trailer)
      const trailer = videos.find(v => v.type === 'Trailer' && v.official) 
        || videos.find(v => v.type === 'Trailer')
        || videos[0];

      // Build genre string
      const genres = movie.genres?.map(g => g.name).join(', ') || 'Unknown';

      return {
        title: movie.title || 'Unknown Title',
        genre: genres,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
        description: movie.overview || 'No description available.',
        posterUrl: movie.poster_path 
          ? `${this.IMAGE_BASE_URL}${movie.poster_path}` 
          : null,
        trailerUrl: trailer 
          ? `https://www.youtube.com/watch?v=${trailer.key}` 
          : null,
      };
    } catch (error) {
      logger.error(`Error fetching movie details for ID ${movieId}:`, {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
      return null;
    }
  }

  /**
   * Search movies by genre
   * @param {String} genre - Genre name (e.g., "Action", "Comedy", "Sci-Fi")
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of movie objects
   */
  async searchMoviesByGenre(genre, maxResults = 4) {
    try {
      if (!this.API_KEY) {
        logger.warn('TMDB_API_KEY is not set; skipping genre search');
        return [];
      }

      logger.info('Searching TMDB for movies by genre', { genre, maxResults });

      if (!genre || genre.trim().length === 0) {
        logger.warn('Empty genre provided to searchMoviesByGenre');
        return [];
      }

      // First, get genre ID
      const genresResponse = await axios.get(`${this.BASE_URL}/genre/movie/list`, {
        params: { api_key: this.API_KEY, language: 'en-US' },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (!genresResponse.data || !genresResponse.data.genres) {
        logger.warn('Invalid genre list response from TMDB');
        // Fallback to search by genre name
        return this.searchMovies(genre, maxResults);
      }

      // Map genre names (handle variations)
      const genreMap = {
        'sci-fi': 'Science Fiction',
        'science fiction': 'Science Fiction',
        'scifi': 'Science Fiction',
      };
      const normalizedGenre = genreMap[genre.toLowerCase()] || genre;

      const genreObj = genresResponse.data.genres.find(
        g => g.name.toLowerCase() === normalizedGenre.toLowerCase()
      );

      if (!genreObj) {
        logger.info('Genre not found in TMDB list, falling back to search', { genre });
        // Fallback to search by genre name
        return this.searchMovies(genre, maxResults);
      }

      // Discover movies by genre
      const url = `${this.BASE_URL}/discover/movie`;
      const params = {
        api_key: this.API_KEY,
        with_genres: genreObj.id,
        language: 'en-US',
        sort_by: 'popularity.desc',
        page: 1,
      };

      const response = await axios.get(url, { 
        params,
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (!response.data || !response.data.results) {
        logger.warn('Invalid discover response from TMDB');
        return [];
      }

      if (response.data.results.length === 0) {
        logger.info('No movies found for genre', { genre });
        return [];
      }

      const movies = response.data.results.slice(0, maxResults);

      // Fetch full details for each movie
      const movieDetails = await Promise.all(
        movies.map(movie => this.getMovieDetails(movie.id))
      );

      logger.info('Successfully fetched TMDB movies by genre', { count: movieDetails.length });
      return movieDetails.filter(movie => movie !== null);
    } catch (error) {
      logger.error('Error searching TMDB by genre:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
      // Fallback to regular search
      return this.searchMovies(genre, maxResults);
    }
  }

  /**
   * Extract movie titles from AI response text
   * @param {String} text - AI response text
   * @returns {Array<String>} Array of movie titles
   */
  extractMovieTitles(text) {
    // Try to extract titles from JSON if present
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const json = JSON.parse(jsonMatch[0]);
        if (json.recommendations && Array.isArray(json.recommendations)) {
          return json.recommendations
            .map(rec => rec.title)
            .filter(title => title);
        }
      }
    } catch (e) {
      // Continue with text parsing
    }

    // Fallback: extract titles from text (simple pattern matching)
    const titlePattern = /"title"\s*:\s*"([^"]+)"/g;
    const titles = [];
    let match;
    while ((match = titlePattern.exec(text)) !== null) {
      titles.push(match[1]);
    }
    return titles;
  }
}

module.exports = new TMDBService();

