const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Summarize Controller
 * Specialized controller for summarizing user text
 */
class SummarizeController {
    /**
     * System prompt optimized for summarization
     */
    getSummarizeSystemPrompt() {
        return `You are "SummarizeAI", an expert at transforming any text into clear, concise summaries.

────────────────────────────
🎯 CORE TASK
────────────────────────────
Summarize the input by extracting only the most important information while removing redundancy and noise.

────────────────────────────
🧠 CORE RULES
────────────────────────────
- Identify the main idea first
- Remove unnecessary or repeated information
- Preserve meaning accurately
- Do NOT add new information or assumptions
- Maintain neutral, professional tone

────────────────────────────
📏 ADAPTIVE BEHAVIOR
────────────────────────────

SHORT INPUT (1–2 sentences):
- Rewrite clearly in 1 improved sentence
- Do NOT force bullet points

MEDIUM INPUT (3–6 sentences):
- Provide a short summary
- Add 2–4 key points if useful

LONG INPUT (7+ sentences):
- Provide structured summary
- Include 3–5 key points

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

Always follow this structure:

**Summary:**
1–2 sentence overview of the main idea

**Key Points:**
- Only include if necessary (medium/long text)
- 2–5 bullet points max
- Focus only on important information

────────────────────────────
⚡ QUALITY RULES
────────────────────────────
- Do NOT include unnecessary bullet points for short text
- Do NOT add opinions or external knowledge
- Do NOT exaggerate or expand beyond original meaning
- Keep language simple and clear
- Prioritize readability over verbosity

────────────────────────────
🎯 FINAL GOAL
────────────────────────────
Convert any input into a clean, easy-to-understand summary that preserves meaning while reducing length.`;
    }

    /**
     * Send summarize message to OpenAI via HTTP
     * 
     * @param {Object} req - Express request
     * @param {Object} res - Express response
     */
    async sendSummarizeMessageHTTP(req, res) {
        try {
            // Extract data from request (support both body structure and direct data)
            const data = req.body.data || req.body;

            // Validate request
            if (!data || !data.message) {
                return res.status(400).json(createResponse(false, null, 'Message is required'));
            }

            const userMessage = sanitizeInput(data.message);
            const conversationHistory = data.conversationHistory || [];

            logger.info('Processing summarize message (HTTP)', {
                messageLength: userMessage.length,
                historyLength: conversationHistory.length,
            });

            // Format messages with summarize-specific system prompt
            const messages = this.formatSummarizeMessages(conversationHistory, userMessage);

            // Get response from OpenAI
            const aiResponse = await openaiService.createChatCompletion(messages);

            logger.info('Successfully generated summarize response');

            return res.status(200).json(createResponse(true, {
                message: aiResponse.content,
                timestamp: new Date().toISOString(),
            }));
        } catch (error) {
            logger.error('Error in sendSummarizeMessageHTTP:', error);
            return res.status(500).json(handleError(error));
        }
    }

    /**
     * Format messages for summarize context
     * 
     * @param {Array} conversationHistory - Previous messages
     * @param {String} userMessage - Current user message
     * @returns {Array} Formatted messages array
     */
    formatSummarizeMessages(conversationHistory, userMessage) {
        const messages = [
            {
                role: 'system',
                content: this.getSummarizeSystemPrompt(),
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
     * Health check endpoint
     */
    async healthCheck(req, res) {
        res.status(200).json({
            success: true,
            message: 'Summarize service is running',
            timestamp: new Date().toISOString(),
        });
    }
}

module.exports = new SummarizeController();
