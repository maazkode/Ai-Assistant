/**
 * Utility functions for text processing and formatting
 */

/**
 * Truncate text to a maximum length
 * @param {String} text - Text to truncate
 * @param {Number} maxLength - Maximum length
 * @returns {String} Truncated text
 */
const truncateText = (text, maxLength = 1000) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Sanitize user input to prevent injection attacks
 * @param {String} input - User input
 * @returns {String} Sanitized input
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  
  // Remove any potentially harmful characters
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .trim()
    .substring(0, 5000); // Limit to reasonable length
};

/**
 * Format conversation history for storage
 * @param {Array} messages - Array of messages
 * @returns {Array} Formatted messages
 */
const formatConversationHistory = (messages) => {
  if (!Array.isArray(messages)) return [];
  
  return messages.map((msg) => ({
    text: truncateText(msg.text),
    isUser: Boolean(msg.isUser),
    timestamp: msg.timestamp || new Date().toISOString(),
  }));
};

/**
 * Create a standardized response object
 * @param {Boolean} success - Success status
 * @param {Object} data - Response data
 * @param {String} message - Optional message
 * @returns {Object} Formatted response
 */
const createResponse = (success, data = null, message = null) => {
  return {
    success,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
};

module.exports = {
  truncateText,
  sanitizeInput,
  formatConversationHistory,
  createResponse,
};
