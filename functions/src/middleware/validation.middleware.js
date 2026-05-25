const { logger } = require('firebase-functions');

/**
 * Validate request data middleware
 * @param {Object} data - Request data to validate
 * @param {Array} requiredFields - Array of required field names
 * @throws {Error} If validation fails
 */
const validateRequest = (data, requiredFields) => {
  if (!data) {
    throw new Error('Request data is missing');
  }

  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }
};

/**
 * Error handler middleware
 * @param {Error} error - Error object
 * @returns {Object} Formatted error response
 */
const handleError = (error) => {
  logger.error('Error occurred:', error);

  // Determine error type and status code
  let statusCode = 500;
  let message = 'An internal error occurred';

  if (error.message.includes('Missing required field')) {
    statusCode = 400;
    message = error.message;
  } else if (error.message.includes('OpenAI API Error')) {
    statusCode = 502;
    message = 'AI service is temporarily unavailable';
  } else if (error.message.includes('unauthorized')) {
    statusCode = 401;
    message = 'Unauthorized access';
  }

  return {
    error: true,
    statusCode,
    message,
    details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  };
};

module.exports = {
  validateRequest,
  handleError,
};
