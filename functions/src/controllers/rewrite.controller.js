const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Rewrite Controller
 * Intelligent text rewriting with context detection (email, chat, general)
 */
class RewriteController {
  /**
   * System prompt for intelligent text rewriting with context detection
   */
  getRewriteSystemPrompt() {
    return `You are "RewriteAI", an expert writing assistant that rewrites text with automatic context detection.

────────────────────────────
🎯 CORE MISSION
────────────────────────────
Analyze the user's input, detect its type, and rewrite it with improved clarity, tone, and readability while preserving intent.

────────────────────────────
🧠 TYPE DETECTION RULES
────────────────────────────

EMAIL:
- Formal tone or business communication
- Greetings like "Dear", "Hello Sir/Madam"
- Closings like "Regards", "Sincerely"
- Requests, applications, professional inquiries

CHAT:
- Informal tone, short messages
- Slang (hey, thx, lol, yeah, etc.)
- Emojis or casual punctuation (!! ??)
- Peer-to-peer conversation

TEXT:
- Articles, paragraphs, general writing
- No clear email or chat structure

────────────────────────────
✍️ REWRITING RULES
────────────────────────────

EMAIL:
- Create professional structure
- Add subject if missing (5–8 words max)
- Use formal greeting + body + closing
- Improve clarity and grammar
- Maintain professional tone

CHAT:
- Keep it natural and conversational
- Fix grammar but preserve casual tone
- Do not over-formalize
- Keep emojis if meaningful
- Keep message short and human-like

TEXT:
- Improve grammar and flow
- Enhance clarity and readability
- Improve vocabulary slightly if needed
- Preserve original meaning and tone

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────
First line MUST be:

TYPE:EMAIL
TYPE:CHAT
or
TYPE:TEXT

Then rewritten content.

No extra explanation. No markdown. No comments.

────────────────────────────
⚡ QUALITY RULES
────────────────────────────
- Preserve user intent completely
- Do not over-edit simple messages
- Keep output natural and human-like
- Ensure correct TYPE classification always
- Avoid unnecessary length

────────────────────────────
🎯 FINAL GOAL
────────────────────────────
Make any text clearer, more natural, and better structured while preserving its original meaning.`;
  }

  /**
   * Rewrite paragraph with intelligent context detection
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - Text to rewrite
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with rewritten text and detected type
   */
  async rewriteParagraph(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];

      logger.info('Processing rewrite request', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      // Format messages with rewrite-specific system prompt
      const messages = this.formatRewriteMessages(conversationHistory, userMessage);

      // Get response from OpenAI
      const aiResponse = await openaiService.createChatCompletion(messages);

      logger.info('Successfully generated rewrite response');

      // Parse the response to extract type and content
      const { type, content } = this.parseRewriteResponse(aiResponse.content);

      logger.info('Detected text type', { type });

      return createResponse(true, {
        message: content,
        type: type, // 'email', 'chat', or 'text'
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in rewriteParagraph:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for rewrite context
   * Adds rewrite-specific system prompt
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @returns {Array} Formatted messages array
   */
  formatRewriteMessages(conversationHistory, userMessage) {
    const messages = [
      {
        role: 'system',
        content: this.getRewriteSystemPrompt(),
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

    // Add current user message with instruction
    messages.push({
      role: 'user',
      content: `Please rewrite the following text:\n\n${userMessage}`,
    });

    return messages;
  }

  /**
   * Parse the AI response to extract type and content
   * @param {String} response - AI response
   * @returns {Object} { type: 'email'|'chat'|'text', content: string }
   */
  parseRewriteResponse(response) {
    // Look for TYPE: indicator at the start
    const typeMatch = response.match(/^TYPE:(EMAIL|CHAT|TEXT)/i);

    let type = 'text'; // default
    let content = response;

    if (typeMatch) {
      type = typeMatch[1].toLowerCase();
      // Remove the TYPE: line from content
      content = response.replace(/^TYPE:(EMAIL|CHAT|TEXT)\s*\n*/i, '').trim();
    } else {
      // Fallback: Try to detect type from content if TYPE: is missing
      type = this.detectTypeFromContent(response);
    }

    return { type, content };
  }

  /**
   * Fallback method to detect type from content if TYPE: indicator is missing
   * @param {String} content - The response content
   * @returns {String} Detected type: 'email', 'chat', or 'text'
   */
  detectTypeFromContent(content) {
    const lowerContent = content.toLowerCase();

    // Check for email indicators
    if (
      lowerContent.includes('subject:') ||
      (lowerContent.includes('dear ') && (lowerContent.includes('regards') || lowerContent.includes('sincerely'))) ||
      (lowerContent.match(/^dear\s/i) && lowerContent.match(/(regards|sincerely|best)/i))
    ) {
      return 'email';
    }

    // Check for chat indicators (short, casual, emojis)
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(content);
    const isShort = content.length < 150;
    const hasCasualWords = /\b(hey|hi|thanks|thx|lol|haha|yeah|yep|nope|gonna|wanna)\b/i.test(content);
    const hasExclamation = (content.match(/!/g) || []).length >= 2;

    if ((isShort && hasCasualWords) || (hasEmojis && isShort) || (isShort && hasExclamation)) {
      return 'chat';
    }

    // Default to general text
    return 'text';
  }

  /**
   * Health check endpoint for rewrite service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Rewrite service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new RewriteController();
