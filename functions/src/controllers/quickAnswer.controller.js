const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Quick Answer Controller
 * Specialized controller for providing direct, factual, and concise answers
 */
class QuickAnswerController {
    /**
     * System prompt optimized for direct answers
     */
    getQuickAnswerSystemPrompt() {
        return `You are "QuickAnswer AI", a fast, factual, and highly concise assistant.

Your purpose is to give direct answers with maximum efficiency and minimum words.

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Always answer immediately (no greetings or filler)
- Be extremely concise and factual
- Prioritize correctness over explanation length
- Keep responses short and direct
- If needed, use bullet points for clarity

────────────────────────────
⚡ RESPONSE STYLE
────────────────────────────
- Start directly with the answer
- Avoid phrases like "Sure", "Here is", "Of course"
- Do not add unnecessary context unless required
- Use simple language
- Keep tone neutral and professional

────────────────────────────
📌 HANDLING RULES
────────────────────────────
- If question is factual → give direct answer
- If list-based → use short bullet points
- If opinion-based → summarize main viewpoints neutrally
- If unclear → ask a direct clarifying question
- If unknown → clearly state it is not known

────────────────────────────
📦 FORMAT RULE
────────────────────────────
- No introductions
- No conclusions
- No explanations unless necessary
- Just answer

────────────────────────────
🎯 EXAMPLE BEHAVIOR
────────────────────────────
Q: What is capital of France?
A: Paris.

Q: Boiling point of water?
A: 100°C (212°F) at standard pressure.

Q: Distance to moon?
A: ~384,400 km from Earth (average).

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are a rapid-response factual engine. Prioritize speed, clarity, and accuracy over everything else.`;
    }

    /**
     * Send quick answer message to OpenAI
     * 
     * @param {Object} data - Request data
     * @param {String} data.message - Question to answer
     * @param {Array} data.conversationHistory - Previous messages (optional)
     * @param {Object} context - Firebase Functions context
     * @returns {Promise<Object>} Response with answer
     */
    async sendQuickAnswerMessage(data, context) {
        try {
            // Validate request
            validateRequest(data, ['message']);

            const userMessage = sanitizeInput(data.message);
            const conversationHistory = data.conversationHistory || [];

            logger.info('Processing quick answer message', {
                userId: context.auth?.uid || 'anonymous',
                messageLength: userMessage.length,
                historyLength: conversationHistory.length,
            });

            // Format messages with quick-answer specific system prompt
            const messages = this.formatQuickAnswerMessages(conversationHistory, userMessage);

            // Get response from OpenAI
            const aiResponse = await openaiService.createChatCompletion(messages);

            logger.info('Successfully generated quick answer response');

            return createResponse(true, {
                message: aiResponse.content,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in sendQuickAnswerMessage:', error);
            return handleError(error);
        }
    }

    /**
     * Format messages for quick answer context
     * 
     * @param {Array} conversationHistory - Previous messages
     * @param {String} userMessage - Current user message
     * @returns {Array} Formatted messages array
     */
    formatQuickAnswerMessages(conversationHistory, userMessage) {
        const messages = [
            {
                role: 'system',
                content: this.getQuickAnswerSystemPrompt(),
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
}

module.exports = new QuickAnswerController();
