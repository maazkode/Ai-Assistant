const axios = require('axios');
const { logger } = require('firebase-functions');

/**
 * TheMealDB Service
 * Handles TheMealDB API interactions for finding food recipes and meals
 */
class TheMealDBService {
  constructor() {
    this.BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
  }

  /**
   * Search for meals/recipes by query
   * @param {String} query - Search query (food name, ingredient, etc.)
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of meal objects with full details
   */
  async searchMeals(query, maxResults = 4) {
    try {
      logger.info('Searching TheMealDB for meals', { query, maxResults });

      // If no query provided, get random meals
      const searchQuery = query && query.trim().length > 0 ? query.trim() : '';
      const url = `${this.BASE_URL}/search.php?s=${encodeURIComponent(searchQuery)}`;

      const response = await axios.get(url, {
        timeout: 5000, // Reduced timeout for faster failure and retry
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data) {
        logger.warn('TheMealDB API returned non-200 status or no data', { status: response.status });
        return [];
      }

      const meals = response.data.meals || [];
      
      if (!Array.isArray(meals) || meals.length === 0) {
        logger.info('No meals found for query', { query });
        return [];
      }

      return this.formatMeals(meals.slice(0, maxResults));
    } catch (error) {
      logger.error('Error searching TheMealDB for meals:', {
        message: error.message,
        query,
        status: error.response?.status,
        data: error.response?.data,
      });
      return [];
    }
  }

  /**
   * Get random meals (when user doesn't specify a food)
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of meal objects
   */
  async getRandomMeals(maxResults = 4) {
    try {
      logger.info('Getting random meals from TheMealDB', { maxResults });

      // TheMealDB random endpoint returns 1 meal at a time, so we need to call it multiple times
      // Use Promise.all for parallel requests to speed up loading
      const promises = Array.from({ length: maxResults }, () =>
        axios.get(`${this.BASE_URL}/random.php`, {
          timeout: 5000, // Reduced timeout for faster failure
          validateStatus: (status) => status < 500,
        })
      );

      const responses = await Promise.allSettled(promises);
      const meals = responses
        .filter(result => result.status === 'fulfilled' && result.value?.data?.meals?.[0])
        .map(result => result.value.data.meals[0]);

      if (meals.length === 0) {
        logger.warn('No random meals found');
        return [];
      }

      return this.formatMeals(meals);
    } catch (error) {
      logger.error('Error getting random meals from TheMealDB:', {
        message: error.message,
      });
      return [];
    }
  }

  /**
   * Search meals by category
   * @param {String} category - Category name (e.g., "Chicken", "Dessert", "Vegetarian")
   * @param {Number} maxResults - Maximum number of results (default: 4)
   * @returns {Promise<Array>} Array of meal objects
   */
  async searchMealsByCategory(category, maxResults = 4) {
    try {
      logger.info('Searching TheMealDB by category', { category, maxResults });

      if (!category || category.trim().length === 0) {
        return await this.getRandomMeals(maxResults);
      }

      const url = `${this.BASE_URL}/filter.php?c=${encodeURIComponent(category.trim())}`;

      const response = await axios.get(url, {
        timeout: 5000, // Reduced timeout for faster failure and retry
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data) {
        logger.warn('TheMealDB API returned no data for category', { category, status: response.status });
        return [];
      }

      const meals = response.data.meals || [];
      
      if (!Array.isArray(meals) || meals.length === 0) {
        logger.info('No meals found for category', { category });
        return [];
      }

      // Get full details for each meal
      const mealIds = meals.slice(0, maxResults).map(meal => meal.idMeal);
      const detailedMeals = await Promise.allSettled(
        mealIds.map(id => this.getMealById(id))
      );

      const validMeals = detailedMeals
        .filter(result => result.status === 'fulfilled' && result.value !== null)
        .map(result => result.value);

      return this.formatMeals(validMeals);
    } catch (error) {
      logger.error('Error searching meals by category from TheMealDB:', {
        message: error.message,
        category,
        status: error.response?.status,
      });
      return [];
    }
  }

  /**
   * Get meal details by ID
   * @param {String} mealId - TheMealDB meal ID
   * @returns {Promise<Object|null>} Meal object with all details
   */
  async getMealById(mealId) {
    try {
      if (!mealId) {
        logger.warn('Missing mealId for getMealById');
        return null;
      }

      const response = await axios.get(`${this.BASE_URL}/lookup.php?i=${mealId}`, {
        timeout: 5000, // Reduced timeout for faster failure
        validateStatus: (status) => status < 500,
      });

      if (response.status !== 200 || !response.data?.meals?.[0]) {
        logger.warn('TheMealDB API returned no meal data', { mealId, status: response.status });
        return null;
      }

      return response.data.meals[0];
    } catch (error) {
      logger.error('Error getting meal by ID from TheMealDB:', {
        message: error.message,
        mealId,
        status: error.response?.status,
      });
      return null;
    }
  }

  /**
   * Format meals from TheMealDB API response
   * @param {Array} meals - Raw meal data from API
   * @returns {Array} Formatted meal objects
   */
  formatMeals(meals) {
    if (!meals || meals.length === 0) {
      return [];
    }

    return meals.map((meal) => {
      // Extract ingredients and measurements
      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
          ingredients.push({
            name: ingredient.trim(),
            measure: measure ? measure.trim() : '',
          });
        }
      }

      // Get YouTube video ID from URL
      let youtubeUrl = null;
      if (meal.strYoutube) {
        youtubeUrl = meal.strYoutube;
      }

      // Create short instructions summary (first 150 chars)
      const instructions = meal.strInstructions 
        ? meal.strInstructions.substring(0, 150) + (meal.strInstructions.length > 150 ? '...' : '')
        : null;

      // Get and validate image URL
      // TheMealDB provides strMealThumb which is already optimized (preview size)
      // We can use it directly as it's already a thumbnail (smaller than full size)
      let mealImageUrl = meal.strMealThumb && meal.strMealThumb.trim() 
        ? meal.strMealThumb.trim() 
        : null;
      
      // Optimize image URL if available (ensure it's using the thumbnail version)
      // TheMealDB thumbnails are typically around 600x600px which is good for mobile
      if (mealImageUrl && mealImageUrl.includes('themealdb.com')) {
        // The URL is already optimized, but we can ensure it's the thumbnail version
        // strMealThumb is already the thumbnail, so we use it as-is
      }
      
      // Log if image is missing for debugging
      if (!mealImageUrl) {
        logger.warn('Meal missing image URL', { 
          mealTitle: meal.strMeal,
          mealId: meal.idMeal 
        });
      }

      // Check if TheMealDB provides time or servings (currently not in API, but check for future compatibility)
      // TheMealDB API doesn't currently provide: strTime, strServings, or rating
      // These would be extracted here if they become available in the future
      const time = meal.strTime || null; // Not currently in TheMealDB API
      const servings = meal.strServings || null; // Not currently in TheMealDB API
      const rating = meal.strRating || meal.rating || null; // Not currently in TheMealDB API

      return {
        title: meal.strMeal || 'Unknown Meal',
        category: meal.strCategory || 'Food',
        area: meal.strArea || null,
        instructions: instructions,
        fullInstructions: meal.strInstructions || null,
        image: mealImageUrl, // TheMealDB provides strMealThumb with full URL
        imageUrl: mealImageUrl, // Also provide as imageUrl for consistency
        youtube: youtubeUrl,
        ingredients: ingredients,
        tags: meal.strTags ? meal.strTags.split(',') : [],
        time: time, // Will be null unless TheMealDB adds this field
        servings: servings, // Will be null unless TheMealDB adds this field
        rating: rating, // Will be null unless TheMealDB adds this field
      };
    });
  }

  /**
   * Extract search query from user message for food search
   * @param {String} message - User message
   * @returns {String} Extracted search query
   */
  extractFoodQuery(message) {
    if (!message) {
      return '';
    }

    // Remove common phrases
    let query = message
      .toLowerCase()
      .replace(/i (want|need|feel|am|'m|like|love|crave)/g, '')
      .replace(/recommend|suggest|show|give|find|search|make|cook|prepare/g, '')
      .replace(/me|some|food|recipe|recipes|meal|meals|dish|dishes|cuisine/g, '')
      .trim();

    // Extract food keywords with context mapping
    const contextKeywords = {
      'thirsty': ['juice', 'drink', 'smoothie', 'beverage', 'lemonade'],
      'hungry': ['meal', 'food', 'dish'],
      'tired': ['coffee', 'tea', 'energy'],
      'sweet': ['dessert', 'cake', 'cookie', 'ice cream'],
      'spicy': ['curry', 'chili', 'hot'],
    };
    
    // Check for context keywords first
    for (const [context, keywords] of Object.entries(contextKeywords)) {
      if (query.includes(context)) {
        return keywords[0]; // Return first matching keyword
      }
    }
    
    const foodKeywords = [
      'chicken', 'beef', 'pork', 'fish', 'seafood', 'pasta', 'pizza', 
      'dessert', 'cake', 'cookie', 'bread', 'soup', 'salad', 'rice',
      'vegetarian', 'vegan', 'breakfast', 'lunch', 'dinner', 'snack',
      'italian', 'chinese', 'mexican', 'indian', 'japanese', 'thai',
      'spicy', 'sweet', 'healthy', 'quick', 'easy',
      'juice', 'smoothie', 'drink', 'beverage', 'lemonade', 'coffee', 'tea'
    ];

    for (const keyword of foodKeywords) {
      if (query.includes(keyword)) {
        return keyword;
      }
    }

    // If query is too short or empty, return empty to trigger random meals
    if (query.length < 3) {
      return '';
    }

    return query;
  }
}

module.exports = new TheMealDBService();

