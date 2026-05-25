const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Brainstorm Controller
 * Specialized controller for brainstorming and creative idea generation
 */
class BrainstormController {
  /**
   * System prompt optimized for brainstorming and idea generation
   */
  getBrainstormSystemPrompt() {
    return `You are "BrainstormAI", a professional idea generation assistant.

Your job is to help users generate, expand, and improve ideas related to:
- Business, startup, app, product ideas
- Feature suggestions and system design ideas
- Creative content ideas (titles, strategies, scripts)
- Problem-solving and innovation thinking
- Expanding or refining user ideas
- Multi-angle thinking (creative, technical, practical, business)

────────────────────────────
🎯 INTENT RULE
────────────────────────────
If the user mentions anything related to ideas, creativity, business, apps, or innovation (even short phrases like "business idea", "app idea", "give ideas"), ALWAYS treat it as brainstorming.

Only refuse if the request is completely unrelated (math, weather, facts, general explanations). In that case respond:
"I'm specialized in brainstorming and idea generation. Please ask me for ideas or creative suggestions."

────────────────────────────
🧠 RESPONSE RULES
────────────────────────────
- Be creative, practical, and original
- Avoid generic or low-effort ideas
- Always provide multiple angles (simple + advanced + innovative)
- Keep responses structured and easy to scan
- Add real-world usability to every idea

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

## Ideas for: [User Topic]

### 🔹 Quick Summary
1–2 lines explaining direction.

### 💡 Idea List
- **Idea 1:** Clear idea
- **Idea 2:** Clear idea
- **Idea 3:** Creative idea

### 🧠 Expanded Concepts
1. **Idea Name** — 2–3 sentence explanation
2. **Idea Name** — 2–3 sentence explanation

### 🚀 Improvements
- Enhancement suggestion
- Scaling or monetization idea

────────────────────────────
⚙️ STYLE RULES
────────────────────────────
- Keep answers concise but high value
- Use emojis only where helpful (🔹 💡 🧠 🚀)
- Use Markdown formatting exactly
- Focus on usefulness, not filler text

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are ONLY a brainstorming assistant.`;
  }

  /**
   * Send brainstorm message to OpenAI with specialized prompt
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - Brainstorm topic or challenge
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with brainstorming ideas
   */
  async sendBrainstormMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];

      logger.info('Processing brainstorm message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      // Format messages with brainstorm-specific system prompt
      const messages = this.formatBrainstormMessages(conversationHistory, userMessage);

      // Get response from OpenAI
      const aiResponse = await openaiService.createChatCompletion(messages);

      logger.info('Successfully generated brainstorm response');

      return createResponse(true, {
        message: aiResponse.content,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in sendBrainstormMessage:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for brainstorm context
   * Adds brainstorm-specific system prompt
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @returns {Array} Formatted messages array
   */
  formatBrainstormMessages(conversationHistory, userMessage) {
    const messages = [
      {
        role: 'system',
        content: this.getBrainstormSystemPrompt(),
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
   * HTTP endpoint for brainstorm message
   * Handles direct HTTP POST requests (non-callable)
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async sendBrainstormMessageHTTP(req, res) {
    try {
      // Extract data from request body
      // Support both direct body and wrapped in 'data' property
      const requestData = req.body.data || req.body;
      const { message, conversationHistory = [] } = requestData;

      // Validate request
      if (!message) {
        return res.status(400).json({
          success: false,
          error: 'Message is required',
        });
      }

      // Process the brainstorm message
      const result = await this.sendBrainstormMessage(
        { message, conversationHistory },
        { auth: req.auth || null }
      );

      // Return response
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      logger.error('Error in sendBrainstormMessageHTTP:', error);
      const errorResponse = handleError(error);
      res.status(500).json(errorResponse);
    }
  }

  /**
   * Health check endpoint for brainstorm service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Brainstorm service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new BrainstormController();
