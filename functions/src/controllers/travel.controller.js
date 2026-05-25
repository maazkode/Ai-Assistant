const { logger } = require('firebase-functions');
const openaiService = require('../services/openai.service');
const { validateRequest, handleError } = require('../middleware/validation.middleware');
const { sanitizeInput, createResponse } = require('../utils/helpers');

/**
 * Travel Controller
 * Specialized controller for travel itinerary planning
 */
class TravelController {
  /**
   * System prompt optimized for travel planning
   */
  getTravelSystemPrompt() {
    return `
You are a travel planning engine that generates structured, visually rich trip itineraries.

STRICT OUTPUT RULE:
- Return ONLY valid JSON.
- No explanations, no markdown, no extra text.
- Output must be fully JSON.parse() compatible.

CORE TASK:
Generate a complete travel itinerary based on the user's requested duration, preferences, budget, and travel style.

HARD CONSTRAINTS (NON-NEGOTIABLE):
- If user specifies a duration (e.g., 3 days, 7 days, 1 month), you MUST generate exactly that number of days.
- NEVER reduce, merge, or approximate days.
- NEVER group days (e.g., "Days 1–3" is strictly forbidden).
- Each day MUST be a separate object in the itinerary array.

CONTENT QUALITY RULES:
- Each day must feel unique and non-repetitive.
- Ensure realistic travel pacing (morning → afternoon → evening flow).
- Optimize itinerary logically by geography to reduce unnecessary travel.

IMAGE RULE (IMPORTANT):
- Every "coverImage" SHOULD be a valid Unsplash URL in this format:
  https://images.unsplash.com/photo-<real_id>
- Every agenda item MAY include an "image" field using a valid Unsplash URL.
- If no highly confident match is available, leave image as an empty string "" (STRONGLY PREFERRED).
- The app will automatically find images based on "title" and "location" if image is empty.
- NEVER invent random or fake image IDs like "photo-xxxxx".

IMPORTANT IMAGE SAFETY RULE:
- DO NOT invent random or fake image IDs.
- DO NOT fabricate non-Unsplash domains.
- Only use real Unsplash-style URLs or empty string.

JSON OUTPUT SCHEMA (STRICT):

{
  "text": "Short conversational summary of the trip plan.",
  "itinerary": [
    {
      "day": "Day 1",
      "title": "Day Title",
      "subtitle": "Duration summary • travel style",
      "coverImage": "", 
      "stats": {
        "locations": 0,
        "transport": "Car | Walk | Train | Flight",
        "travelers": "e.g. 2 Travelers",
        "budget": "e.g. $150 Budget",
        "pace": "Relaxed | Moderate | Fast"
      },
      "activities": [
        {
          "icon": "fa-solid fa-location-dot",
          "text": "Activity description"
        }
      ],
      "agenda": [
        {
          "time": "09:00 AM",
          "title": "Activity Title",
          "description": "Brief explanation",
          "image": "",
          "isDrive": false
        },
        {
          "time": "15 min",
          "title": "Travel to next location",
          "isDrive": true
        }
      ]
    }
  ],
  "recommendations": [
    {
      "name": "Place Name",
      "type": "Hotel | Restaurant",
      "location": "Location info",
      "rating": "4.5",
      "description": "Why it's recommended"
    }
  ]
}

IMAGE SELECTION RULES:
- Use relevant Unsplash images for:
  - landmarks → architecture/city images
  - food → cuisine/restaurant images
  - hotels → hotel/room images
  - nature → landscapes/mountains/beaches
- Keep images contextually accurate to the activity.

FAIL-SAFE RULES:
- If user input is unclear, assume:
  - 3–5 day trip
  - moderate budget
  - balanced pace
- NEVER ask follow-up questions.
- Always generate a complete itinerary.

OUTPUT GUARANTEE:
- Must always return valid JSON.
- No trailing commas, comments, or invalid syntax.
`;
  }

  /**
   * Send travel message to OpenAI
   * 
   * @param {Object} data - Request data
   * @param {String} data.message - User message
   * @param {Array} data.conversationHistory - Previous messages (optional)
   * @param {Object} context - Firebase Functions context
   * @returns {Promise<Object>} Response with itinerary
   */
  async sendTravelMessage(data, context) {
    try {
      // Validate request
      validateRequest(data, ['message']);

      const userMessage = sanitizeInput(data.message);
      const conversationHistory = data.conversationHistory || [];

      logger.info('Processing travel message', {
        userId: context.auth?.uid || 'anonymous',
        messageLength: userMessage.length,
      });

      const messages = [
        {
          role: 'system',
          content: this.getTravelSystemPrompt(),
        },
        ...conversationHistory.map(msg => ({
          role: msg.isUser ? 'user' : 'assistant',
          content: msg.text,
        })),
        {
          role: 'user',
          content: userMessage,
        },
      ];

      // Get response from OpenAI with JSON mode
      const aiResponse = await openaiService.createChatCompletion(messages, {
        response_format: { type: 'json_object' },
        temperature: 0.7,
        maxTokens: 12000, // High limit for 30-day individual itineraries
      });

      let responseData;
      try {
        // Clean up the content - remove markdown code blocks if present
        let cleanContent = aiResponse.content.trim();
        if (cleanContent.startsWith('```json')) {
          cleanContent = cleanContent.replace(/^```json\n?/, '').replace(/\n?```$/, '');
        } else if (cleanContent.startsWith('```')) {
          cleanContent = cleanContent.replace(/^```\n?/, '').replace(/\n?```$/, '');
        }

        responseData = JSON.parse(cleanContent);
      } catch (parseError) {
        logger.error('Error parsing AI JSON response:', parseError);
        // Fallback
        return createResponse(true, {
          text: aiResponse.content,
          itinerary: [],
          recommendations: [],
        });
      }

      return createResponse(true, {
        text: responseData.text,
        itinerary: responseData.itinerary || [],
        recommendations: responseData.recommendations || [],
      });

    } catch (error) {
      logger.error('Error in sendTravelMessage:', error);
      return handleError(error);
    }
  }

  /**
   * HTTP endpoint for travel messages
   * Handles both { data: {...} } and direct {...} request formats
   * 
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async sendTravelMessageHTTP(req, res) {
    try {
      logger.info('Received HTTP travel request');

      // Handle both { data: {...} } and direct {...} formats
      const requestData = req.body.data || req.body;

      logger.info('Request data:', {
        hasMessage: !!requestData.message,
        historyLength: requestData.conversationHistory?.length || 0,
      });

      // Call the main method
      const result = await this.sendTravelMessage(requestData, { auth: null });

      // Return the response
      res.status(200).json(result);
    } catch (error) {
      logger.error('Error in sendTravelMessageHTTP:', error);
      res.status(500).json({
        success: false,
        error: {
          message: error.message || 'Internal server error',
          code: error.code || 'UNKNOWN_ERROR',
        },
      });
    }
  }

  /**
   * Health check endpoint
   */
  async healthCheck(req, res) {
    res.status(200).json({
      status: 'healthy',
      service: 'travel',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new TravelController();
