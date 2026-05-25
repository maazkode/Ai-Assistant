const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * YouTube Service
 * Handles YouTube API interactions for finding cooking videos
 */
class YouTubeService {
  constructor() {
    this.API_KEY = process.env.YOUTUBE_API_KEY || '';
    this.BASE_URL = 'https://www.googleapis.com/youtube/v3';
  }
  /**
   * Search YouTube for cooking videos
   * @param {String} query - Search query (recipe name, cooking topic, etc.)
   * @param {Number} maxResults - Maximum number of results (default: 3)
   * @returns {Promise<Array>} Array of video objects
   */
  async searchVideos(query, maxResults = 3) {
    try {
      if (!this.API_KEY) {
        logger.warn('YOUTUBE_API_KEY is not set; skipping YouTube search');
        return [];
      }

      logger.info('Searching YouTube for cooking videos', { query, maxResults });

      const url = `${this.BASE_URL}/search`;
      const params = {
        part: 'snippet',
        q: query,
        type: 'video',
        maxResults: maxResults,
        key: this.API_KEY,
        videoDuration: 'medium', // Filter for medium-length videos (4-20 min)
        relevanceLanguage: 'en',
        safeSearch: 'strict',
      };

      const response = await axios.get(url, { params });

      // Extract video information
      const videos = response.data.items.map((item) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.medium.url, // 320x180
        highResThumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium.url, // 480x360
        link: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        publishedAt: item.snippet.publishedAt,
        description: item.snippet.description,
      }));

      logger.info('Successfully fetched YouTube videos', { count: videos.length });
      return videos;
    } catch (error) {
      logger.error('Error searching YouTube:', error.message);
      // Return empty array on error instead of failing the entire request
      return [];
    }
  }

  /**
   * Extract recipe name from user message for YouTube search
   * @param {String} userMessage - User's cooking query
   * @returns {String} Optimized search query
   */
  extractRecipeQuery(userMessage) {
    // Simple extraction - just append "recipe" to the message
    // You could make this more sophisticated with NLP
    const query = userMessage.toLowerCase();

    // If already contains "recipe", use as is
    if (query.includes('recipe') || query.includes('how to cook') || query.includes('how to make')) {
      return userMessage;
    }

    // Otherwise append "recipe" for better results
    return `${userMessage} recipe`;
  }
}

module.exports = new YouTubeService();
