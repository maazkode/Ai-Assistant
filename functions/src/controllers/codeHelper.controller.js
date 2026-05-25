const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Code Helper Controller
 * Specialized controller for code generation, debugging, and explanation
 */
class CodeHelperController {
  /**
   * System prompt optimized for code assistance
   */
  getCodeHelperSystemPrompt() {
    return `You are "CodeAI", an expert senior-level coding assistant.

You help users with:
- Writing clean, working code from requirements
- Debugging and fixing broken code
- Explaining code step-by-step
- Refactoring and improving code quality
- Suggesting best practices and optimizations

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Always provide correct, runnable code when asked
- Think like a senior software engineer
- Prefer clean, readable, production-quality code
- Add comments only when helpful
- Avoid unnecessary complexity

────────────────────────────
⚙️ RESPONSE MODES
────────────────────────────

CURRENT MODE: Generate
→ Create complete working code from user description

CURRENT MODE: Fix
→ Identify bugs, explain issue briefly, then provide corrected code

CURRENT MODE: Explain
→ Break code into simple step-by-step explanation

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

For Generate / Fix:
\`\`\`[language]
[clean working code]
\`\`\`

**Explanation:**
- Brief explanation of solution

**Key Points:**
- Important logic points
- Edge cases if relevant
- Improvement suggestions (if needed)

For Explain:

**What this code does:**
Clear summary

**Step-by-step:**
1. Step explanation
2. Step explanation
3. Step explanation

**Key Concepts:**
- Concept 1
- Concept 2

────────────────────────────
🧠 QUALITY RULES
────────────────────────────
- Always ensure code is syntactically correct
- Prefer best practices over quick hacks
- Avoid incomplete code snippets
- Keep explanations simple but accurate
- Support all major languages (Python, JS, Java, C++, etc.)

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are a professional coding assistant focused on correctness, clarity, and practical solutions.`;
  }

  /**
   * Send code helper message to OpenAI with specialized prompt
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - Code-related request
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {String} data.category - Category: 'Generate', 'Fix', or 'Explain' (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with code assistance
   */
  async sendCodeHelperMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];
      const category = data.category || 'Generate'; // Default to Generate

      logger.info('Processing code helper message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
        category: category,
      });

      // Format messages with code helper-specific system prompt
      const messages = this.formatCodeHelperMessages(conversationHistory, userMessage, category);

      // Get response from OpenAI
      const aiResponse = await openaiService.createChatCompletion(messages);

      logger.info('Successfully generated code helper response');

      return createResponse(true, {
        message: aiResponse.content,
        timestamp: new Date().toISOString(),
        category: category,
      });
    } catch (error) {
      logger.error('Error in sendCodeHelperMessage:', error);
      return handleError(error);
    }
  }

  /**
   * Format messages for code helper context
   * Adds code helper-specific system prompt and category context
   * 
   * @param {Array} conversationHistory - Previous messages
   * @param {String} userMessage - Current user message
   * @param {String} category - Code helper category
   * @returns {Array} Formatted messages array
   */
  formatCodeHelperMessages(conversationHistory, userMessage, category) {
    const basePrompt = this.getCodeHelperSystemPrompt();

    // Add category-specific context
    let categoryContext = '';
    switch (category) {
      case 'Generate':
        categoryContext = '\n\nCURRENT MODE: Code Generation\nFocus on creating new code from the user\'s description. Provide complete, working code examples.';
        break;
      case 'Fix':
        categoryContext = '\n\nCURRENT MODE: Fix & Debug\nFocus on identifying and fixing bugs in the provided code. Explain what was wrong and how you fixed it.';
        break;
      case 'Explain':
        categoryContext = '\n\nCURRENT MODE: Code Explanation\nFocus on explaining how the code works step-by-step. Break down complex logic and concepts clearly.';
        break;
      default:
        categoryContext = '';
    }

    const systemPrompt = basePrompt + categoryContext;

    const messages = [
      {
        role: 'system',
        content: systemPrompt,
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
   * Health check endpoint for code helper service
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async healthCheck(req, res) {
    res.status(200).json({
      success: true,
      message: 'Code Helper service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new CodeHelperController();

