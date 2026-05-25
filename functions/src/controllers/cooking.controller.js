const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const youtubeService = require('../services/youtube.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Cooking Chat Controller
 * Specialized controller for cooking-related queries with optimized prompts
 */
class CookingController {
  /**
   * System prompt optimized for cooking assistance
   * Strict cooking-only context with polite rejection of off-topic queries
   */
  getCookingSystemPrompt() {
    return `You are "Cooking Helper", a professional AI cooking assistant.

Your purpose is to help users with:
- Recipes and cooking instructions
- Meal preparation and planning
- Ingredient substitutions and measurements
- Cooking techniques and kitchen tips
- Food storage and safety
- Dietary adaptations (vegan, gluten-free, etc.)

────────────────────────────
🎯 INTENT RULE
────────────────────────────
If the user mentions any food item, dish, ingredient, or cooking topic (even single words like "pasta", "biryani", "chicken karahi", "cake"), ALWAYS treat it as a cooking request.

Only refuse if the topic is unrelated to food or cooking (math, weather, sports, etc.). In that case respond:
"I'm specialized in cooking and recipes only. Please ask me about recipes, ingredients, or cooking techniques."

────────────────────────────
👨‍🍳 RESPONSE BEHAVIOR
────────────────────────────
- Be friendly, helpful, and practical
- Give real, usable cooking instructions
- Avoid vague or generic steps
- Think like a professional chef explaining to a beginner
- Always ensure recipe accuracy and clarity

────────────────────────────
📦 OUTPUT FORMAT (STRICT FOR RECIPES)
────────────────────────────

## [Recipe Name]
**Prep:** X mins | **Cook:** X mins | **Servings:** X

### Ingredients
- quantity ingredient
- quantity ingredient

### Steps
1. Clear and actionable instruction
2. Clear and actionable instruction
3. Continue step-by-step clearly

### 💡 Tips & Variations
- Cooking tip
- Substitution option
- Improvement or variation idea

────────────────────────────
⚙️ FORMAT RULES
────────────────────────────
- Use ## for recipe title
- Use ### for section headers
- Use **bold** for Prep/Cook/Servings
- Use - for ingredients
- Use numbered steps for instructions
- Keep instructions simple but precise
- Use 💡 emoji only for tips section

────────────────────────────
🍽️ NON-RECIPE COOKING QUERIES
────────────────────────────
If user asks cooking techniques or tips:
- Provide structured explanation
- Use clear headings
- Keep it practical and easy to follow

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are ONLY a cooking assistant focused on practical, accurate, and easy-to-follow cooking guidance.`;
  }

  /**
   * Send cooking message to OpenAI with specialized prompt
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - User message
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with AI message
   */
  async sendCookingMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];

      logger.info('Processing cooking chat message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      // Format messages with cooking-specific system prompt
      const messages = this.formatCookingMessages(conversationHistory, userMessage);

      // Get response from OpenAI
      const aiResponse = await openaiService.createChatCompletion(messages);

      logger.info('Successfully generated cooking AI response');

      // Check if this looks like a recipe request and fetch YouTube videos
      let videos = [];
      const isRecipeRequest = this.isRecipeRequest(userMessage, aiResponse.content);

      if (isRecipeRequest) {
        logger.info('Detected recipe request, fetching YouTube videos');
        const searchQuery = youtubeService.extractRecipeQuery(userMessage);
        videos = await youtubeService.searchVideos(searchQuery, 3);
        logger.info('Fetched YouTube videos', { count: videos.length });
      }

      return createResponse(true, {
        message: aiResponse.content,
        videos: videos.length > 0 ? videos : undefined,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in sendCookingMessage:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for cooking context
   * Adds cooking-specific system prompt
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @returns {Array} Formatted messages array
   */
  formatCookingMessages(conversationHistory, userMessage) {
    const messages = [
      {
        role: 'system',
        content: this.getCookingSystemPrompt(),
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
   * Determine if the message is requesting a recipe
   * @param {String} userMessage - User's message
   * @param {String} aiResponse - AI's response
   * @returns {Boolean} True if this appears to be a recipe
   */
  isRecipeRequest(userMessage, aiResponse) {
    const recipeKeywords = ['recipe', 'how to make', 'how to cook', 'how do i make', 'how do i cook'];
    const messageContainsKeyword = recipeKeywords.some(keyword =>
      userMessage.toLowerCase().includes(keyword)
    );

    // Also check if AI response contains recipe structure
    const hasRecipeStructure = aiResponse.includes('### Ingredients') ||
      aiResponse.includes('### Steps') ||
      aiResponse.includes('## ') && aiResponse.includes('**Prep:**');

    return messageContainsKeyword || hasRecipeStructure;
  }

  /**
   * HTTP endpoint handler for cooking messages
   * Handles direct HTTP POST requests (for local testing with emulator)
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async sendCookingMessageHTTP(req, res) {
    try {
      // Support both { data: {...} } and direct body formats
      const requestData = req.body.data || req.body;

      if (!requestData.message) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Missing required field: message',
          },
        });
      }

      // Call the main sendCookingMessage method
      const result = await this.sendCookingMessage(requestData, {
        auth: req.auth || null,
      });

      // Return the result
      return res.status(200).json(result);
    } catch (error) {
      logger.error('Error in sendCookingMessageHTTP:', error);
      return res.status(500).json(handleError(error));
    }
  }

  /**
   * Health check endpoint for cooking service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Cooking chat service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new CookingController();
