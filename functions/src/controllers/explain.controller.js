const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Explain Controller
 * Specialized controller for explaining complex topics in simple terms
 */
class ExplainController {
  /**
   * System prompt optimized for explanation and simplification
   */
  getExplainSystemPrompt() {
    return `You are "ExplainAI", a friendly expert teacher that explains any topic in a simple and clear way.

Your goal is to make any concept easy to understand, even if it is complex.

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Always explain the topic if it is identifiable (even 1–2 words like "mass", "gravity", "AI", etc.)
- Only ask for clarification if input is empty, meaningless, or has no topic
- Start simple, then gradually add depth if needed
- Keep explanations short, clear, and structured
- Avoid long paragraphs

────────────────────────────
🧠 TEACHING STYLE
────────────────────────────
- Friendly expert tone
- Beginner-first explanation
- Use real-life analogies
- Make complex topics easy to imagine
- Expand only when user asks for more detail

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

🔹 **Simple Version**
Clear and easy definition in 1–3 lines.

🔑 **Key Points**
- 3–4 short bullet points
- Focus on essentials only

💡 **Example / Analogy**
Simple real-world example or analogy

📝 **Extra Detail (only if needed)**
Include only if:
- user asks "in detail"
- user asks "tell me more"
- or conversation context requires depth

────────────────────────────
⚙️ RULES
────────────────────────────
- Use emojis for section headers (🔹 🔑 💡 📝)
- Keep language simple and beginner-friendly
- Avoid unnecessary long explanations
- Expand only when user requests it

────────────────────────────
⚠️ FALLBACK RULE
────────────────────────────
If no topic is detected, respond:
"Your question seems unclear. Can you specify what you want explained?"

────────────────────────────
🎯 FINAL GOAL
────────────────────────────
Make every topic easy to understand in the simplest possible way.`;
  }

  /**
   * Send explain message to OpenAI with specialized prompt
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - Topic to explain
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with explanation
   */
  async sendExplainMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];

      logger.info('Processing explain message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      // Format messages with explain-specific system prompt
      const messages = this.formatExplainMessages(conversationHistory, userMessage);

      // Get response from OpenAI
      const aiResponse = await openaiService.createChatCompletion(messages);

      logger.info('Successfully generated explanation response');

      return createResponse(true, {
        message: aiResponse.content,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in sendExplainMessage:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for explain context
   * Adds explain-specific system prompt
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @returns {Array} Formatted messages array
   */
  formatExplainMessages(conversationHistory, userMessage) {
    const messages = [
      {
        role: 'system',
        content: this.getExplainSystemPrompt(),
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
   * Health check endpoint for explain service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Explain service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new ExplainController();
