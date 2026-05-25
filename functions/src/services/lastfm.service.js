const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * Last.fm Service
 * Handles Last.fm API interactions for finding music tracks, albums, and artists
 */
class LastFMService {
  constructor() {
    this.API_KEY = process.env.LASTFM_API_KEY || '';
    this.BASE_URL = 'https://ws.audioscrobbler.com/2.0/';
    this.SHARED_SECRET = ''; // Not needed for read-only operations
  }

  /**
   * Search for tracks by query
   * @param {String} query - Search query (track name, artist, etc.)
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of track objects with full details
   */
  async searchTracks(query, maxResults = 4) {
    try {
      if (!this.API_KEY) {
        logger.warn('LASTFM_API_KEY is not set; skipping track search');
        return [];
      }

      logger.info('Searching Last.fm for tracks', { query, maxResults });

      if (!query || query.trim().length === 0) {
        logger.warn('Empty query provided to searchTracks');
        return [];
      }

      const response = await axios.get(this.BASE_URL, {
        params: {
          method: 'track.search',
          api_key: this.API_KEY,
          track: query.trim(),
          format: 'json',
          limit: maxResults,
        },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data) {
        logger.warn('Last.fm API returned non-200 status or no data', { status: response.status });
        return [];
      }

      const tracks = response.data.results?.trackmatches?.track || [];
      
      if (!Array.isArray(tracks)) {
        // Handle single track result
        const singleTrack = [tracks];
        return this.formatTracks(singleTrack.slice(0, maxResults));
      }

      return this.formatTracks(tracks.slice(0, maxResults));
    } catch (error) {
      logger.error('Error searching Last.fm for tracks:', {
        message: error.message,
        query,
        status: error.response?.status,
        data: error.response?.data,
      });
      return [];
    }
  }

  /**
   * Get track details including album artwork
   * @param {String} trackName - Track name
   * @param {String} artistName - Artist name
   * @returns {Promise<Object|null>} Track object with all details
   */
  async getTrackInfo(trackName, artistName) {
    try {
      if (!this.API_KEY) {
        return null;
      }

      if (!trackName || !artistName) {
        logger.warn('Missing trackName or artistName for getTrackInfo');
        return null;
      }

      const response = await axios.get(this.BASE_URL, {
        params: {
          method: 'track.getInfo',
          api_key: this.API_KEY,
          track: trackName.trim(),
          artist: artistName.trim(),
          format: 'json',
        },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data?.track) {
        logger.warn('Last.fm API returned no track data', { status: response.status });
        return null;
      }

      const track = response.data.track;
      return this.formatSingleTrack(track);
    } catch (error) {
      logger.error('Error getting track info from Last.fm:', {
        message: error.message,
        trackName,
        artistName,
        status: error.response?.status,
      });
      return null;
    }
  }

  /**
   * Search for top tracks by genre or mood
   * @param {String} genre - Genre name (e.g., "rock", "pop", "jazz")
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of track objects
   */
  async getTopTracksByTag(tag, maxResults = 4) {
    try {
      if (!this.API_KEY) {
        logger.warn('LASTFM_API_KEY is not set; skipping tag top tracks');
        return [];
      }

      logger.info('Getting top tracks by tag from Last.fm', { tag, maxResults });

      if (!tag || tag.trim().length === 0) {
        logger.warn('Empty tag provided to getTopTracksByTag');
        return [];
      }

      const response = await axios.get(this.BASE_URL, {
        params: {
          method: 'tag.gettoptracks',
          api_key: this.API_KEY,
          tag: tag.trim().toLowerCase(),
          format: 'json',
          limit: maxResults,
        },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data) {
        logger.warn('Last.fm API returned non-200 status or no data', { status: response.status });
        return [];
      }

      const tracks = response.data.tracks?.track || [];
      
      if (!Array.isArray(tracks)) {
        const singleTrack = [tracks];
        return this.formatTracks(singleTrack.slice(0, maxResults));
      }

      return this.formatTracks(tracks.slice(0, maxResults));
    } catch (error) {
      logger.error('Error getting top tracks by tag from Last.fm:', {
        message: error.message,
        tag,
        status: error.response?.status,
      });
      return [];
    }
  }

  /**
   * Format tracks from Last.fm API response
   * @param {Array} tracks - Raw track data from API
   * @returns {Array} Formatted track objects
   */
  formatTracks(tracks) {
    if (!tracks || tracks.length === 0) {
      return [];
    }

    return tracks.map((track) => {
      // Get largest available image (usually index 2 or 3 for large/extralarge)
      const images = track.image || [];
      let imageUrl = null;
      
      // Try to get large image (index 2) or extralarge (index 3)
      if (images.length > 2 && images[2]?.['#text']) {
        imageUrl = images[2]['#text'];
      } else if (images.length > 1 && images[1]?.['#text']) {
        imageUrl = images[1]['#text'];
      } else if (images.length > 0 && images[0]?.['#text']) {
        imageUrl = images[0]['#text'];
      }

      return {
        title: track.name || 'Unknown Track',
        artist: track.artist || 'Unknown Artist',
        album: track.album || null,
        imageUrl: imageUrl,
        genre: null, // Last.fm doesn't provide genre in search results
        year: null, // Last.fm doesn't provide year in search results
        description: null,
      };
    });
  }

  /**
   * Format single track with full details
   * @param {Object} track - Raw track data from API
   * @returns {Object} Formatted track object
   */
  formatSingleTrack(track) {
    if (!track) {
      return null;
    }

    // Get largest available image
    const images = track.album?.image || track.image || [];
    let imageUrl = null;
    
    if (images.length > 2 && images[2]?.['#text']) {
      imageUrl = images[2]['#text'];
    } else if (images.length > 1 && images[1]?.['#text']) {
      imageUrl = images[1]['#text'];
    } else if (images.length > 0 && images[0]?.['#text']) {
      imageUrl = images[0]['#text'];
    }

    // Extract tags/genres
    const tags = track.toptags?.tag || [];
    const genres = tags.slice(0, 3).map(tag => tag.name).join(', ') || null;

    return {
      title: track.name || 'Unknown Track',
      artist: track.artist?.name || 'Unknown Artist',
      album: track.album?.title || null,
      imageUrl: imageUrl,
      genre: genres,
      year: null, // Last.fm doesn't provide release year
      description: track.wiki?.summary || track.wiki?.content || null,
    };
  }

  /**
   * Extract search query from user message for music search
   * @param {String} message - User message
   * @returns {String} Extracted search query
   */
  extractMusicQuery(message) {
    if (!message) {
      return 'popular music';
    }

    // Remove common phrases
    let query = message
      .toLowerCase()
      .replace(/i (want|need|feel|am|'m)/g, '')
      .replace(/recommend|suggest|show|give|find/g, '')
      .replace(/me|some|music|songs|tracks|artists/g, '')
      .trim();

    // If query is too short or empty, use mood-based search
    if (query.length < 3) {
      // Try to extract mood/emotion
      const moodKeywords = {
        sad: 'sad',
        happy: 'happy',
        energetic: 'energetic',
        relaxed: 'relaxed',
        angry: 'aggressive',
        tired: 'calm',
        bored: 'upbeat',
        stressed: 'peaceful',
      };

      for (const [mood, searchTerm] of Object.entries(moodKeywords)) {
        if (message.toLowerCase().includes(mood)) {
          return searchTerm;
        }
      }

      return 'popular music';
    }

    return query;
  }
}

module.exports = new LastFMService();


