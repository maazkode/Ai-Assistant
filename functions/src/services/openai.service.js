const { openai, OPENAI_CONFIG } = require('../config/openai.config');
const { logger } = require('firebase-functions');

/**
 * OpenAI Service
 * Handles all OpenAI API interactions with streaming support
 */
class OpenAIService {
  /**
   * Generate chat completion with streaming support
   * @param {Array} messages - Array of message objects with role and content
   * @param {Object} options - Additional options (temperature, maxTokens, etc.)
   * @returns {Promise<Stream>} OpenAI streaming response
   */
  async createChatCompletionStream(messages, options = {}) {
    try {
      const config = {
        model: options.model || OPENAI_CONFIG.model,
        messages: messages,
        temperature: options.temperature || OPENAI_CONFIG.temperature,
        max_tokens: options.maxTokens || OPENAI_CONFIG.maxTokens,
        stream: true,
      };

      logger.info('Creating OpenAI chat completion stream', {
        model: config.model,
        messagesCount: messages.length,
      });

      const stream = await openai.chat.completions.create(config);
      return stream;
    } catch (error) {
      logger.error('Error creating OpenAI stream:', error);
      throw new Error(`OpenAI API Error: ${error.message}`);
    }
  }

  /**
   * Generate non-streaming chat completion
   * @param {Array} messages - Array of message objects with role and content
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} OpenAI response
   */
  async createChatCompletion(messages, options = {}) {
    try {
      const config = {
        model: options.model || OPENAI_CONFIG.model,
        messages: messages,
        temperature: options.temperature !== undefined ? options.temperature : OPENAI_CONFIG.temperature,
        max_tokens: options.maxTokens || OPENAI_CONFIG.maxTokens,
        stream: false,
      };

      // Add response_format if provided (for JSON mode)
      if (options.response_format) {
        config.response_format = options.response_format;
      }

      logger.info('Creating OpenAI chat completion', {
        model: config.model,
        messagesCount: messages.length,
      });

      const response = await openai.chat.completions.create(config);
      return response.choices[0].message;
    } catch (error) {
      logger.error('Error creating OpenAI completion:', error);
      throw new Error(`OpenAI API Error: ${error.message}`);
    }
  }

  /**
   * Format conversation history for OpenAI
   * @param {Array} conversationHistory - Array of previous messages
   * @param {String} newMessage - New user message
   * @returns {Array} Formatted messages array
   */
  formatMessages(conversationHistory = [], newMessage) {
    const messages = [
      {
        role: 'system',
        content: `You are a helpful AI assistant. Provide clear, well-structured, and informative responses.

FORMATTING GUIDELINES:
- Use **bold** for important terms and emphasis
- Use # for main headings
- Use ## for subheadings
- Use ### for sub-subheadings
- Use bullet points (- or •) for lists
- Use numbered lists (1., 2., 3.) for sequential steps
- Use > for quotes or important notes
- Use \`code\` for technical terms or code snippets
- Use proper paragraphs with line breaks for readability
- Structure your response with clear sections when appropriate

RESPONSE STRUCTURE (when applicable):
1. Brief introduction or summary
2. Main content organized with headings
3. Key points in bullet format
4. Examples or explanations in paragraphs
5. Conclusion or next steps (if relevant)

Always aim for clarity and readability. Use formatting to enhance understanding.`,
      },
    ];

    // Add conversation history
    conversationHistory.forEach((msg) => {
      messages.push({
        role: msg.isUser ? 'user' : 'assistant',
        content: msg.text,
      });
    });

    // Add new user message
    messages.push({
      role: 'user',
      content: newMessage,
    });

    return messages;
  }
}

module.exports = new OpenAIService();
