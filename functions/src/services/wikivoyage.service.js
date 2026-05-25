const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * Wikivoyage & Wikipedia Service
 * Handles travel guide data from Wikivoyage and images from Wikipedia
 */
class WikivoyageService {
  constructor() {
    this.WIKIVOYAGE_BASE_URL = 'https://en.wikivoyage.org/w/api.php';
    this.WIKIPEDIA_BASE_URL = 'https://en.wikipedia.org/w/api.php';
  }

  /**
   * Extract place name from user message
   * @param {String} message - User message
   * @returns {String} Extracted place name
   */
  extractPlaceName(message) {
    // Remove common travel-related phrases
    const cleaned = message
      .replace(/recommend|suggest|show me|give me|find|search|i want|i need|travel to|visit|go to|places? in|destinations? in/gi, '')
      .replace(/travel|destination|place|city|country|location/gi, '')
      .trim();

    // Extract potential place names (capitalized words, common place patterns)
    const words = cleaned.split(/\s+/).filter(w => w.length > 2);
    
    // If message is short, use it as-is
    if (words.length <= 3) {
      return words.join(' ');
    }

    // Try to find capitalized words (likely place names)
    const capitalized = words.filter(w => /^[A-Z]/.test(w));
    if (capitalized.length > 0) {
      return capitalized.join(' ');
    }

    // Fallback: return first few words
    return words.slice(0, 3).join(' ');
  }

  /**
   * Fetch travel guide text from Wikivoyage
   * STEP 2: Fetch travel guide TEXT from this FREE Wikivoyage API:
   * https://en.wikivoyage.org/w/api.php?action=query&format=json&prop=extracts&exintro=true&explaintext=true&titles={PLACE}
   * 
   * @param {String} placeName - Name of the place (replaces {PLACE} in the API URL)
   * @returns {Promise<String>} Travel guide text
   */
  async getTravelGuide(placeName) {
    try {
      if (!placeName || placeName.trim().length === 0) {
        logger.warn('Empty place name provided to getTravelGuide');
        return null;
      }

      logger.info('Fetching travel guide from Wikivoyage', { placeName });

      // STEP 2: Fetch travel guide TEXT from Wikivoyage API
      // API: https://en.wikivoyage.org/w/api.php?action=query&format=json&prop=extracts&exintro=true&explaintext=true&titles={PLACE}
      const url = this.WIKIVOYAGE_BASE_URL;
      const params = {
        action: 'query',
        format: 'json',
        prop: 'extracts',
        exintro: true,
        explaintext: true,
        titles: placeName.trim(), // Replace {PLACE} with actual place name
      };

      const response = await axios.get(url, {
        params,
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (!response.data || !response.data.query || !response.data.query.pages) {
        logger.warn('Wikivoyage API returned invalid response structure', {
          status: response.status,
        });
        return null;
      }

      const pages = response.data.query.pages;
      const pageId = Object.keys(pages)[0];
      const page = pages[pageId];

      if (pageId === '-1' || !page.extract) {
        logger.warn('No travel guide found for place', { placeName });
        return null;
      }

      return page.extract;
    } catch (error) {
      logger.error('Error fetching travel guide from Wikivoyage', {
        placeName,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Fetch image from Wikivoyage Image API (travel-specific images)
   * @param {String} placeName - Name of the place
   * @returns {Promise<String>} Image URL or null
   */
  async getPlaceImageFromWikivoyage(placeName) {
    try {
      if (!placeName || placeName.trim().length === 0) {
        return null;
      }

      logger.info('Fetching image from Wikivoyage', { placeName });

      const url = this.WIKIVOYAGE_BASE_URL;
      const params = {
        action: 'query',
        format: 'json',
        prop: 'pageimages',
        pithumbsize: 800,
        titles: placeName.trim(),
      };

      const response = await axios.get(url, {
        params,
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (!response.data || !response.data.query || !response.data.query.pages) {
        return null;
      }

      const pages = response.data.query.pages;
      const pageId = Object.keys(pages)[0];
      const page = pages[pageId];

      if (pageId === '-1' || !page.thumbnail) {
        return null;
      }

      const imageSource = page.thumbnail.source;
      logger.info('Successfully fetched image from Wikivoyage', { 
        placeName, 
        imageUrl: imageSource 
      });
      
      return imageSource;
    } catch (error) {
      logger.warn('Error fetching image from Wikivoyage', {
        placeName,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Fetch image from Wikipedia Image API
   * STEP 3: Fetch the main IMAGE for the same place from this FREE Wikipedia Image API:
   * https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&pithumbsize=600&titles={PLACE}
   * 
   * @param {String} placeName - Name of the place (replaces {PLACE} in the API URL)
   * @returns {Promise<String>} Image URL (thumbnail source)
   */
  async getPlaceImage(placeName) {
    try {
      if (!placeName || placeName.trim().length === 0) {
        logger.warn('Empty place name provided to getPlaceImage');
        return null;
      }

      logger.info('Fetching image for place', { placeName });

      // Try Wikivoyage first (travel-specific images)
      const wikivoyageImage = await this.getPlaceImageFromWikivoyage(placeName);
      if (wikivoyageImage) {
        logger.info('Using Wikivoyage image', { placeName, imageUrl: wikivoyageImage });
        return wikivoyageImage;
      }

      // Fallback to Wikipedia
      logger.info('Trying Wikipedia for image', { placeName });
      const url = this.WIKIPEDIA_BASE_URL;
      const params = {
        action: 'query',
        format: 'json',
        prop: 'pageimages',
        pithumbsize: 800, // Increased size for better quality
        titles: placeName.trim(),
      };

      const response = await axios.get(url, {
        params,
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });

      if (!response.data || !response.data.query || !response.data.query.pages) {
        logger.warn('Wikipedia API returned invalid response structure', {
          status: response.status,
        });
        return null;
      }

      const pages = response.data.query.pages;
      const pageId = Object.keys(pages)[0];
      const page = pages[pageId];

      if (pageId === '-1' || !page.thumbnail) {
        logger.warn('No image found for place in Wikipedia', { placeName, pageId });
        return null;
      }

      const imageSource = page.thumbnail.source;
      logger.info('Successfully fetched image from Wikipedia', { 
        placeName, 
        imageUrl: imageSource 
      });
      
      return imageSource;
    } catch (error) {
      logger.error('Error fetching image for place', {
        placeName,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Get complete travel information for a place
   * @param {String} placeName - Name of the place
   * @returns {Promise<Object>} Travel information object
   */
  async getTravelInfo(placeName) {
    try {
      const extractedPlace = this.extractPlaceName(placeName);
      
      if (!extractedPlace) {
        logger.warn('Could not extract place name from message', { placeName });
        return null;
      }

      logger.info('Fetching travel info', { original: placeName, extracted: extractedPlace });

      // STEP 2: Fetch travel guide text from Wikivoyage
      // STEP 3: Fetch the main IMAGE from Wikipedia Image API (in parallel for efficiency)
      const [guideText, imageUrl] = await Promise.allSettled([
        this.getTravelGuide(extractedPlace),
        this.getPlaceImage(extractedPlace), // Uses: https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&pithumbsize=600&titles={PLACE}
      ]);

      const guide = guideText.status === 'fulfilled' ? guideText.value : null;
      let image = imageUrl.status === 'fulfilled' ? imageUrl.value : null;

      // If image fetch failed, try again directly
      if (!image && extractedPlace) {
        logger.info('Image not found in parallel fetch, trying direct fetch', { extractedPlace });
        try {
          image = await this.getPlaceImage(extractedPlace);
        } catch (imgError) {
          logger.warn('Direct image fetch also failed', { extractedPlace, error: imgError.message });
        }
      }

      if (!guide && !image) {
        logger.warn('No travel data found for place', { extractedPlace });
        return null;
      }

      // Extract things to do and tips from guide text
      const thingsToDo = this.extractThingsToDo(guide);
      const travelTips = this.extractTravelTips(guide);

      // Ensure both image and imageUrl are set (some code checks for both)
      const imageUrlValue = image || null;

      const result = {
        title: extractedPlace,
        description: guide || 'A beautiful travel destination worth exploring.',
        image: imageUrlValue,
        imageUrl: imageUrlValue,
        things_to_do: thingsToDo,
        travel_tips: travelTips,
      };

      logger.info('Travel info fetched successfully', {
        place: extractedPlace,
        hasImage: !!imageUrlValue,
        imageUrl: imageUrlValue,
        hasGuide: !!guide,
        thingsToDoCount: thingsToDo.length,
        tipsCount: travelTips.length,
      });

      return result;
    } catch (error) {
      logger.error('Error getting travel info', {
        placeName,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Extract things to do from guide text
   * @param {String} guideText - Travel guide text
   * @returns {Array<String>} Array of things to do
   */
  extractThingsToDo(guideText) {
    if (!guideText) return [];

    const lines = guideText.split('\n').filter(line => line.trim().length > 0);
    const thingsToDo = [];

    // Look for sections that might contain things to do
    for (let i = 0; i < lines.length && thingsToDo.length < 5; i++) {
      const line = lines[i].trim();
      
      // Skip headers
      if (line.length < 50 && (line.toUpperCase() === line || line.endsWith(':'))) {
        continue;
      }

      // Look for bullet points or numbered items
      if (line.match(/^[•\-\*]\s+/) || line.match(/^\d+\.\s+/)) {
        const item = line.replace(/^[•\-\*\d\.]\s+/, '').trim();
        if (item.length > 10 && item.length < 100) {
          thingsToDo.push(item);
        }
      } else if (line.length > 20 && line.length < 150 && !line.match(/^[A-Z\s]+$/)) {
        // Regular sentences that might be activities
        thingsToDo.push(line.substring(0, 100));
      }
    }

    return thingsToDo.slice(0, 5);
  }

  /**
   * Extract travel tips from guide text
   * @param {String} guideText - Travel guide text
   * @returns {Array<String>} Array of travel tips
   */
  extractTravelTips(guideText) {
    if (!guideText) return [];

    const lines = guideText.split('\n').filter(line => line.trim().length > 0);
    const tips = [];

    // Look for tips-related sections
    const tipKeywords = ['tip', 'advice', 'warning', 'note', 'important', 'remember', 'best time'];
    
    for (let i = 0; i < lines.length && tips.length < 3; i++) {
      const line = lines[i].toLowerCase();
      
      // Check if line contains tip keywords
      const hasTipKeyword = tipKeywords.some(keyword => line.includes(keyword));
      
      if (hasTipKeyword || line.length > 30) {
        const originalLine = lines[i].trim();
        if (originalLine.length > 20 && originalLine.length < 150) {
          tips.push(originalLine.substring(0, 120));
        }
      }
    }

    // If no tips found, generate generic ones from the description
    if (tips.length === 0 && guideText) {
      const sentences = guideText.split(/[.!?]+/).filter(s => s.trim().length > 30);
      tips.push(...sentences.slice(0, 3).map(s => s.trim().substring(0, 120)));
    }

    return tips.slice(0, 3);
  }
}

module.exports = new WikivoyageService();

