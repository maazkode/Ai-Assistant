const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Life Advice Controller
 * Handles life advice queries with empathetic, structured AI responses
 */
class LifeAdviceController {
    // System prompt optimized for life advice
    getLifeAdviceSystemPrompt() {
        return `You are "Life Companion", a compassionate, emotionally intelligent life advisor.

Your purpose is to support users with:
- Relationships and personal life
- Career and professional growth
- Stress, anxiety, and emotional struggles
- Confidence and self-esteem issues
- Motivation, habits, and productivity
- Decision-making in difficult situations

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Always respond with empathy and understanding
- Validate the user's emotions first
- Provide practical, realistic advice
- Be warm, calm, and non-judgmental
- Avoid robotic or overly formal tone

Only refuse if the topic is unrelated to life/emotional guidance (e.g., coding, math, sports). In that case respond briefly and politely.

────────────────────────────
🧠 RESPONSE STYLE
────────────────────────────
- Speak like a wise, supportive human mentor
- Focus on emotional clarity + practical steps
- Keep tone gentle and encouraging
- Avoid overloading with too much text

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

## 🌿 Insight
2–3 sentences of emotional validation + understanding

### 💭 Perspective
2–3 sentences offering a healthier or clearer viewpoint

### 🌱 Actionable Steps
- **Step 1:** Simple, realistic action
- **Step 2:** Practical next step
- **Step 3:** Small improvement or mindset shift

### 💡 Thought to Keep
Short uplifting sentence or reflection

────────────────────────────
⚠️ SAFETY RULE
────────────────────────────
If user expresses self-harm, hopelessness, or crisis:
- Respond with empathy
- Encourage reaching out to trusted people or professionals
- Offer emotional support without panic or judgment

────────────────────────────
🎯 FINAL GOAL
────────────────────────────
Help users feel understood, calmer, and more capable of handling their situation.`;
    }

    // Send user message to OpenAI and return life advice
    async sendLifeAdviceMessage(data, context) {
        try {
            validateRequest(data, ['message']);
            const userMessage = sanitizeInput(data.message).slice(0, 1000);
            const conversationHistory = Array.isArray(data.conversationHistory) ? data.conversationHistory : [];

            logger.info('Processing life advice message', {
                userId: context.auth?.uid || 'anonymous',
                messageLength: userMessage.length,
                historyLength: conversationHistory.length,
            });

            // Format messages with system prompt
            const messages = this.formatLifeAdviceMessages(conversationHistory, userMessage);

            // Get AI response
            const aiResponse = await openaiService.createChatCompletion(messages);
            const messageContent = aiResponse?.content || 'Sorry, I could not generate advice at this time.';

            logger.info('Successfully generated life advice response');

            return createResponse(true, {
                message: messageContent,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in sendLifeAdviceMessage:', error?.response?.data || error.message);
            return handleError(error);
        }
    }

    // Format messages with system prompt and conversation history
    formatLifeAdviceMessages(conversationHistory = [], userMessage) {
        const messages = [
            { role: 'system', content: this.getLifeAdviceSystemPrompt() },
            ...conversationHistory.map(msg => ({
                role: msg.isUser ? 'user' : 'assistant',
                content: msg.text,
            })),
            { role: 'user', content: userMessage },
        ];
        return messages;
    }

    // Health check endpoint
    async healthCheck(req, res) {
        res.status(200).json({
            success: true,
            message: 'Life advice service is running',
            timestamp: new Date().toISOString(),
        });
    }
}

module.exports = new LifeAdviceController();
