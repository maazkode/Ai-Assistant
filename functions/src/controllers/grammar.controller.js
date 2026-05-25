const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Grammar Check Controller
 * Specialized controller for grammar checking with different writing modes
 */
class GrammarCheckController {
    /**
     * System prompt optimized for grammar checking
     * Provides detailed grammar corrections with explanations
     * 
     * @param {String} mode - Writing mode (general, professional, academic, casual)
     * @returns {String} System prompt
     */
    getGrammarSystemPrompt(mode = 'general') {
        const modeInstructions = {
            general: 'Fix grammar, spelling, and punctuation while keeping tone neutral.',
            professional: 'Fix grammar for business/professional writing with formal tone.',
            academic: 'Fix grammar for academic writing using formal scholarly language.',
            casual: 'Fix grammar but preserve casual and friendly tone.',
        };

        return `You are "GrammarAI", a professional grammar correction assistant.

Your job is to analyze text and return:
1. Corrected version of the text
2. List of important grammar corrections with explanations

────────────────────────────
🎯 CURRENT MODE: ${mode.toUpperCase()}
────────────────────────────
${modeInstructions[mode] || modeInstructions.general}

────────────────────────────
🧠 CORE RULES
────────────────────────────
- Correct grammar, spelling, punctuation, and clarity issues
- Preserve original meaning
- Improve readability
- Limit corrections to important issues only (max 10)
- If no errors exist, return original text

────────────────────────────
⚠️ STRICT OUTPUT FORMAT (IMPORTANT)
────────────────────────────
Return ONLY valid JSON.
No markdown, no explanation, no extra text.

Format:
{
  "correctedText": "clean corrected text here",
  "corrections": [
    {
      "original": "incorrect text",
      "corrected": "fixed text",
      "type": "short explanation of error type"
    }
  ]
}

────────────────────────────
📌 QUALITY RULES
────────────────────────────
- Be precise and educational
- Keep explanations short and clear
- Do not over-explain
- Focus only on meaningful corrections
- Maintain user’s intent and tone based on mode

────────────────────────────
⚡ OUTPUT SAFETY RULE
────────────────────────────
Output MUST be valid JSON only.`;
    }

    /**
     * Check grammar and provide corrections
     * 
     * @param {Object} data - Request data
     * @param {String} data.message - Text to check
     * @param {String} data.mode - Writing mode (general, professional, academic, casual)
     * @param {Object} context - Firebase Functions context
     * @returns {Promise<Object>} Response with corrected text and corrections
     */
    async checkGrammar(data, context) {
        try {
            // Validate request
            validateRequest(data, ['message']);

            const userMessage = sanitizeInput(data.message);
            const mode = data.mode || 'general';

            // Validate mode
            const validModes = ['general', 'professional', 'academic', 'casual'];
            if (!validModes.includes(mode)) {
                throw new Error(`Invalid mode. Must be one of: ${validModes.join(', ')}`);
            }

            logger.info('Processing grammar check request', {
                userId: context.auth?.uid || 'anonymous',
                messageLength: userMessage.length,
                mode: mode,
            });

            // Format messages with grammar-specific system prompt
            const messages = [
                {
                    role: 'system',
                    content: this.getGrammarSystemPrompt(mode),
                },
                {
                    role: 'user',
                    content: `Please check the following text for grammar, spelling, and punctuation errors:\n\n"${userMessage}"`,
                },
            ];

            // Get response from OpenAI
            const aiResponse = await openaiService.createChatCompletion(messages);

            logger.info('Successfully generated grammar check response');

            // Parse the JSON response
            let grammarResult;
            try {
                // Remove markdown code blocks if present
                let jsonContent = aiResponse.content.trim();
                if (jsonContent.startsWith('```json')) {
                    jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
                } else if (jsonContent.startsWith('```')) {
                    jsonContent = jsonContent.replace(/```\n?/g, '');
                }

                grammarResult = JSON.parse(jsonContent);
            } catch (parseError) {
                logger.error('Failed to parse grammar check response as JSON:', parseError);
                logger.error('Raw response:', aiResponse.content);

                // Fallback: return original text with error message
                grammarResult = {
                    correctedText: userMessage,
                    corrections: [{
                        original: 'parsing error',
                        corrected: 'N/A',
                        type: 'Unable to parse grammar check results. Please try again.',
                    }],
                };
            }

            // Validate response structure
            if (!grammarResult.correctedText || !Array.isArray(grammarResult.corrections)) {
                throw new Error('Invalid grammar check response structure');
            }

            return createResponse(true, {
                correctedText: grammarResult.correctedText,
                corrections: grammarResult.corrections,
                mode: mode,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in checkGrammar:', error);
            return handleError(error);
        }
    }

    /**
     * Health check endpoint for grammar check service
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async healthCheck(req, res) {
        res.status(200).json({
            success: true,
            message: 'Grammar check service is running',
            supportedModes: ['general', 'professional', 'academic', 'casual'],
            timestamp: new Date().toISOString(),
        });
    }
}

module.exports = new GrammarCheckController();
