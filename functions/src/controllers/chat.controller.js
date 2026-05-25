const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

class ChatController {

  /**
   * Callable Chat (Non-streaming)
   */
  async sendMessage(data, context) {
    try {
      // Auth check (IMPORTANT for production)
      if (!context.auth) {
        return handleError(new Error('Unauthenticated'));
      }

      // Validate required fields
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);

      // Safety: prevent token abuse
      if (typeof userMessage !== 'string' || userMessage.trim().length === 0) {
        return handleError(new Error('Invalid message'));
      }

      if (userMessage.length > 4000) {
        return handleError(new Error('Message too long'));
      }

      const conversationHistory = Array.isArray(data.conversationHistory)
        ? data.conversationHistory
        : [];

      logger.info('Chat request received', {
        uid: context.auth.uid,
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      const messages = openaiService.formatMessages(
        conversationHistory,
        userMessage
      );

      const aiResponse = await openaiService.createChatCompletion(messages);

      return createResponse(true, {
        message: aiResponse?.content || '',
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      logger.error('sendMessage error:', error);
      return handleError(error);
    }
  }

  /**
   * Streaming Chat (SSE)
   */
  async sendMessageStream(req, res) {
    try {
      // SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('Access-Control-Allow-Origin', '*');

      const body = req.body || {};
      const { message, conversationHistory = [] } = body;

      // Validate input
      if (!message || typeof message !== 'string') {
        res.write(`data: ${JSON.stringify({ error: 'Invalid message' })}\n\n`);
        return res.end();
      }

      const userMessage = sanitizeInput(message);

      if (userMessage.length > 4000) {
        res.write(`data: ${JSON.stringify({ error: 'Message too long' })}\n\n`);
        return res.end();
      }

      logger.info('Streaming chat started', {
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      const messages = openaiService.formatMessages(
        conversationHistory,
        userMessage
      );

      const stream = await openaiService.createChatCompletionStream(messages);

      // Stream chunks safely
      for await (const chunk of stream) {
        const content = chunk?.choices?.[0]?.delta?.content;

        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }

        if (chunk?.choices?.[0]?.finish_reason === 'stop') {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          break;
        }
      }

      res.end();
      logger.info('Streaming chat completed');

    } catch (error) {
      logger.error('sendMessageStream error:', error);

      try {
        res.write(`data: ${JSON.stringify(handleError(error))}\n\n`);
      } catch (_) { }

      res.end();
    }
  }

  /**
   * Health Check
   */
  async healthCheck(req, res) {
    return res.status(200).json({
      success: true,
      service: 'chat-controller',
      status: 'running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new ChatController();