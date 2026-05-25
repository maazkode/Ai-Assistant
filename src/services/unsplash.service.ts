import axios from 'axios';
import { UNSPLASH_CONFIG } from '../config/api.config';

class UnsplashService {
  private cache: Map<string, string> = new Map();

  /**
   * Fetch a high-quality image URL from Unsplash based on keywords
   * @param keyword The search term (e.g., 'pasta', 'milan travel')
   * @returns Promise resolving to image URL or null
   */
  async getImageByKeyword(keyword: string): Promise<string | null> {
    if (!keyword) return null;

    // Normalize keyword for caching
    const normalizedKeyword = keyword.toLowerCase().trim();

    // Check internal cache to avoid redundant API calls
    if (this.cache.has(normalizedKeyword)) {
      console.log(`📸 [Unsplash] Cache hit for "${normalizedKeyword}"`);
      return this.cache.get(normalizedKeyword) || null;
    }

    try {
      console.log(`📸 [Unsplash] Searching for "${normalizedKeyword}"...`);

      const response = await axios.get(`${UNSPLASH_CONFIG.BASE_URL}/search/photos`, {
        params: {
          query: normalizedKeyword,
          per_page: 1,
          orientation: 'landscape',
          content_filter: 'high'
        },
        headers: {
          Authorization: `Client-ID ${UNSPLASH_CONFIG.ACCESS_KEY}`,
        },
        timeout: 5000 // 5s timeout
      });

      if (response.data?.results && response.data.results.length > 0) {
        // Return regular size for good quality vs performance balance
        const imageUrl = response.data.results[0].urls.regular;
        this.cache.set(normalizedKeyword, imageUrl);
        return imageUrl;
      }

      console.warn(`⚠️ [Unsplash] No results found for "${normalizedKeyword}"`);
      return null;
    } catch (error: any) {
      console.error('❌ [Unsplash] API Error:', error?.message || error);
      // Return null so fallback logic can take over
      return null;
    }
  }

  /**
   * Clear the image cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export default new UnsplashService();
