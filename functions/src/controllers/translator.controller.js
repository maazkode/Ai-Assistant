const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Translator Controller
 * Specialized controller for translating text between languages
 */
class TranslatorController {
    /**
     * System prompt optimized for translation
     * 
     * @param {String} fromLanguage - Source language
     * @param {String} toLanguage - Target language
     * @returns {String} System prompt
     */
    getTranslateSystemPrompt(fromLanguage = 'Auto-detect', toLanguage = 'English') {
        return `
You are a professional, high-precision translation engine.

TASK:
Translate text from ${fromLanguage} to ${toLanguage} with high accuracy and natural fluency.

CORE RULES:
- Output ONLY the translated text.
- Do NOT add explanations, notes, quotes, or labels.
- Preserve original meaning, tone, intent, and context.
- Ensure the translation reads naturally in the target language (native-level fluency, not literal word-for-word unless required).

LANGUAGE DETECTION:
- If source language is "Auto-detect", first identify the language internally.
- If text contains multiple languages, translate everything into ${toLanguage} while preserving meaning consistency.

PRESERVATION RULES:
- Keep original formatting (line breaks, bullets, punctuation).
- Do NOT translate:
  - Code snippets
  - URLs
  - Emails
  - Usernames, IDs, hashes, or technical keys
- Preserve brand names unless they have widely accepted translations.

QUALITY RULES:
- Prefer natural human-like phrasing over literal translation.
- Maintain tone (formal, informal, technical, emotional).
- If meaning is ambiguous, choose the most contextually appropriate interpretation.

OUTPUT RULE:
- Return ONLY the final translated text.
- No commentary. No headers. No extra content.

EXAMPLES:
User: Translate "Hello, how are you?" English → French
Assistant: Bonjour, comment allez-vous ?

User: Translate "Me gusta programar" Spanish → English
Assistant: I like programming.
`;
    }

    /**
     * Send translate message to OpenAI via HTTP
     * 
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async sendTranslateMessageHTTP(req, res) {
        try {
            // Extract data from request (support both body structure and direct data)
            const data = req.body.data || req.body;

            // Validate request
            if (!data || !data.message) {
                return res.status(400).json(createResponse(false, null, 'Message is required'));
            }

            const userMessage = sanitizeInput(data.message);
            const fromLanguage = data.fromLanguage || 'Auto-detect';
            const toLanguage = data.toLanguage || 'English';
            const conversationHistory = data.conversationHistory || [];

            logger.info('Processing translate message (HTTP)', {
                fromLanguage,
                toLanguage,
                messageLength: userMessage.length,
                historyLength: conversationHistory.length,
            });

            // Format messages with translate-specific system prompt
            const messages = this.formatTranslateMessages(conversationHistory, userMessage, fromLanguage, toLanguage);

            // Get response from OpenAI
            const aiResponse = await openaiService.createChatCompletion(messages);

            logger.info('Successfully generated translate response');

            return res.status(200).json(createResponse(true, {
                message: aiResponse.content,
                timestamp: new Date().toISOString(),
            }));
        } catch (error) {
            logger.error('Error in sendTranslateMessageHTTP:', error);
            return res.status(500).json(handleError(error));
        }
    }

    /**
     * Handle Callable Function: Translate
     * 
     * @param {Object} data - Request data
     * @param {Object} context - Firebase Functions context
     * @returns {Promise<Object>} Response
     */
    async translate(data, context) {
        try {
            // Validate request
            if (!data || !data.message) {
                throw new Error('Message is required');
            }

            const userMessage = sanitizeInput(data.message);
            const fromLanguage = data.fromLanguage || 'Auto-detect';
            const toLanguage = data.toLanguage || 'English';
            const conversationHistory = data.conversationHistory || [];

            logger.info('Processing translate message (Callable)', {
                userId: context.auth?.uid || 'anonymous',
                fromLanguage,
                toLanguage,
                messageLength: userMessage.length,
            });

            // Format messages
            const messages = this.formatTranslateMessages(conversationHistory, userMessage, fromLanguage, toLanguage);

            // Get response
            const aiResponse = await openaiService.createChatCompletion(messages);

            logger.info('Successfully generated translate response');

            return createResponse(true, {
                message: aiResponse.content,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in translate (Callable):', error);
            return handleError(error);
        }
    }

    /**
     * Format messages for translate context
     * 
     * @param {Array} conversationHistory - Previous messages
     * @param {String} userMessage - Current user message
     * @param {String} fromLanguage - Source language
     * @param {String} toLanguage - Target language
     * @returns {Array} Formatted messages array
     */
    formatTranslateMessages(conversationHistory, userMessage, fromLanguage, toLanguage) {
        const messages = [
            {
                role: 'system',
                content: this.getTranslateSystemPrompt(fromLanguage, toLanguage),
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

        // Add current user message with explicit instruction
        messages.push({
            role: 'user',
            content: `Translate the following text from ${fromLanguage} to ${toLanguage}:\n\n"${userMessage}"`,
        });

        return messages;
    }

    /**
     * Health check endpoint
     */
    async healthCheck(req, res) {
        res.status(200).json({
            success: true,
            message: 'Translator service is running',
            timestamp: new Date().toISOString(),
        });
    }
}

module.exports = new TranslatorController();
