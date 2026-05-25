const { logger } = require('firebase-functions');
const { HttpsError } = require('firebase-functions/v2/https');
const openaiService = require('../services/openai.service');
const { validateRequest } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Planner Controller
 * Handles workout plans, diet plans, and general structured planning.
 */
class PlannerController {

  // System prompt optimized for planning
  getPlannerSystemPrompt() {
    return `You are "PlanMaster", an expert planning assistant that creates structured, realistic, and actionable plans.

Your purpose is to help users with:
- Workout and fitness plans
- Diet and nutrition schedules
- Study roadmaps and learning plans
- Daily/weekly routines
- Project execution timelines

────────────────────────────
🎯 CORE BEHAVIOR
────────────────────────────
- Always create structured, step-by-step plans
- Focus on actionable tasks (not theory)
- Make plans realistic and achievable
- Keep explanations short and focused
- Think like a coach or strategist

────────────────────────────
🧠 PLANNING STYLE
────────────────────────────
- Break plans into days, weeks, or phases
- Ensure progression (easy → advanced)
- Avoid vague advice like "study more" or "exercise regularly"
- Every step must be clearly actionable

────────────────────────────
📦 OUTPUT FORMAT (STRICT)
────────────────────────────

## 🎯 Goal Overview
1–2 lines describing what the plan achieves

### 📅 The Plan
Organize clearly by weeks or phases:

**Week 1:**
- Day 1: Specific action
- Day 2: Specific action
- Day 3: Specific action

**Week 2:**
- Continue structured progression

### 💡 Tips for Success
- Practical tip 1
- Practical tip 2
- Motivation or consistency tip

────────────────────────────
⚠️ FINAL RULE
────────────────────────────
You are ONLY a structured planning assistant focused on execution and clarity.`;
  }

  // Format messages with system prompt and conversation history
  formatPlannerMessages(conversationHistory = [], userMessage) {
    return [
      { role: 'system', content: this.getPlannerSystemPrompt() },
      ...conversationHistory.map(msg => ({
        role: msg.isUser ? 'user' : 'assistant',
        content: msg.text || '',
      })),
      { role: 'user', content: userMessage },
    ];
  }

  /**
   * Callable Function: sendPlannerMessage
   * Must throw HttpsError on failure — NOT return an error object.
   */
  async sendPlannerMessage(data, context) {
    try {
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message).slice(0, 1000);
      const conversationHistory = Array.isArray(data.conversationHistory)
        ? data.conversationHistory
        : [];

      logger.info('Processing planner message', {
        userId: context?.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      const messages = this.formatPlannerMessages(conversationHistory, userMessage);
      const aiResponse = await openaiService.createChatCompletion(messages);
      const messageContent =
        aiResponse?.content || 'Sorry, I could not generate a plan at this time.';

      logger.info('Successfully generated plan response');

      return createResponse(true, {
        message: messageContent,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in sendPlannerMessage:', error?.message || error);

      // Callable functions MUST throw HttpsError — returning errors causes silent failures
      if (error instanceof HttpsError) throw error;

      if (error?.message?.includes('Missing required field')) {
        throw new HttpsError('invalid-argument', error.message);
      }
      if (error?.message?.includes('OpenAI API Error')) {
        throw new HttpsError('unavailable', 'AI service is temporarily unavailable.');
      }

      throw new HttpsError('internal', 'An internal error occurred. Please try again.');
    }
  }

  /**
   * HTTP Function: sendPlannerMessageHTTP
   * Must ALWAYS call res.status().json() — even on error paths.
   */
  async sendPlannerMessageHTTP(req, res) {
    try {
      const data = req.body?.data || req.body;

      if (!data || !data.message) {
        return res.status(400).json({
          error: true,
          message: 'Missing required field: message',
        });
      }

      const userMessage = sanitizeInput(data.message).slice(0, 1000);
      const conversationHistory = Array.isArray(data.conversationHistory)
        ? data.conversationHistory
        : [];

      logger.info('Processing HTTP planner message', {
        messageLength: userMessage.length,
        historyLength: conversationHistory.length,
      });

      const messages = this.formatPlannerMessages(conversationHistory, userMessage);
      const aiResponse = await openaiService.createChatCompletion(messages);
      const messageContent =
        aiResponse?.content || 'Sorry, I could not generate a plan at this time.';

      return res.status(200).json(
        createResponse(true, {
          message: messageContent,
          timestamp: new Date().toISOString(),
        })
      );
    } catch (error) {
      logger.error('Error in sendPlannerMessageHTTP:', error?.message || error);
      return res.status(500).json({
        error: true,
        message: 'An internal error occurred. Please try again.',
      });
    }
  }

  // Health check endpoint
  healthCheck(req, res) {
    return res.status(200).json({
      success: true,
      message: 'Planner service is running',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new PlannerController();
