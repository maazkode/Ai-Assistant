const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * Books Service
 * Handles Google Books API interactions for finding book metadata and covers
 */
class BooksService {
  constructor() {
    this.BASE_URL = 'https://www.googleapis.com/books/v1/volumes';
  }

  /**
   * Search for books by query
   * @param {String} query - Search query (book title, author, etc.)
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of formatted book objects
   */
  async searchBooks(query, maxResults = 4) {
    try {
      if (!query || query.trim().length === 0) {
        logger.warn('Empty query provided to searchBooks');
        return [];
      }

      logger.info('Searching Google Books', { query, maxResults });

      const encodedQuery = encodeURIComponent(query.trim());
      const response = await axios.get(`${this.BASE_URL}?q=${encodedQuery}&maxResults=${maxResults}&orderBy=relevance`, {
        timeout: 8000,
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data?.items) {
        logger.warn('Google Books API returned no items', { status: response.status });
        return [];
      }

      return this.formatBooks(response.data.items);
    } catch (error) {
      logger.error('Error searching Google Books:', {
        message: error.message,
        query,
      });
      return [];
    }
  }

  /**
   * Format books from Google Books API response
   * @param {Array} items - Raw book items from API
   * @returns {Array} Formatted book objects
   */
  formatBooks(items) {
    if (!items || items.length === 0) return [];

    return items.map(item => {
      const volumeInfo = item.volumeInfo || {};
      
      // Get highest quality image available
      const imageLinks = volumeInfo.imageLinks || {};
      let imageUrl = imageLinks.extraLarge || 
                     imageLinks.large || 
                     imageLinks.medium || 
                     imageLinks.small || 
                     imageLinks.thumbnail || 
                     null;

      if (imageUrl && imageUrl.startsWith('http:')) {
        imageUrl = imageUrl.replace('http:', 'https:');
      }

      return {
        title: volumeInfo.title || 'Unknown Title',
        author: volumeInfo.authors?.join(', ') || 'Unknown Author',
        description: volumeInfo.description || 'No description available.',
        rating: volumeInfo.averageRating ? volumeInfo.averageRating.toFixed(1) : (4.0 + Math.random()).toFixed(1),
        imageUrl: imageUrl,
        image: imageUrl,
        year: parseInt(volumeInfo.publishedDate?.substring(0, 4)) || 2024,
        genre: volumeInfo.categories?.join(', ') || 'Books'
      };
    });
  }
}

module.exports = new BooksService();
