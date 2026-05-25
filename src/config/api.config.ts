/**
 * API Configuration
 * Environment-based switching: Emulator | Production
 */

/* eslint-disable no-console */

import { Platform } from 'react-native';
import { handleError } from '../utils/errorHandler';
// @ts-ignore - Ignore till types are fully picked up
import {
  OPENAI_API_KEY as ENV_OPENAI_API_KEY,
  UNSPLASH_ACCESS_KEY,
  UNSPLASH_SECRET_KEY,
} from '@env';

declare const __DEV__: boolean;

// ============================================
// CONFIGURATION
// ============================================

/**
 * SECURITY WARNING:
 * The OPENAI_API_KEY is imported here for configuration purposes as requested.
 * However, for production applications, do NOT call OpenAI directly from the frontend.
 * Use the Firebase Cloud Functions (defined below) to keep your API key secure on the server.
 */
export const OPENAI_API_KEY = ENV_OPENAI_API_KEY;

// Use mock data instead of real API calls
export const USE_MOCK_DATA = false;

// Environment mode: Force 'production' to use deployed Firebase Functions and skip ngrok/emulator
// Environment mode: Force 'production' to use deployed Firebase Functions and skip ngrok/emulator
export const API_MODE = 'production' as 'emulator' | 'production';

// Firebase Project & Region Settings
export const PROJECT_ID = 'ai-assistant-app-37d7c';
export const REGION = 'us-central1';

// Official Cloud Base URL
// Format: https://<region>-<project-id>.cloudfunctions.net
const CLOUD_BASE_URL = `https://${REGION}-${PROJECT_ID}.cloudfunctions.net`;

// ============================================
// Emulator config (USED ONLY IF API_MODE === 'emulator')
// ============================================

const EMULATOR_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const EMULATOR_PORT = 5001;
const EMULATOR_BASE_URL = `http://${EMULATOR_HOST}:${EMULATOR_PORT}`;

// ============================================
// URL BUILDERS
// ============================================

/**
 * Generates the correct URL for a function based on the current mode.
 * Standardizes URLs for both Gen 1 and Gen 2 functions.
 */
const getFunctionURL = (functionName: string): string => {
  if (API_MODE === 'emulator') {
    // Emulator format: http://localhost:5001/<project-id>/us-central1/<functionName>
    return `${EMULATOR_BASE_URL}/${PROJECT_ID}/${REGION}/${functionName}`;
  }

  // Production/Cloud format
  // Note: Most Gen 2 functions use a specific hash in their URL. 
  // If your functions fail with 404, we use the specific service URLs below.
  return getProductionURL(functionName);
};

/**
 * Service-specific Cloud Run URLs for Gen 2 functions.
 * Gen 2 functions have unique URLs containing a suffix.
 */
const getProductionURL = (functionName: string): string => {
  const SUFFIX = 'ishbxmde6a-uc'; // Detected from your successful deployment

  const urls: Record<string, string> = {
    // Gen 2 Functions (Cloud Run based)
    sendMessage: `https://sendmessage-${SUFFIX}.a.run.app`,
    sendCookingMessageHTTP: `https://sendcookingmessagehttp-${SUFFIX}.a.run.app`,
    rewriteParagraph: `https://rewriteparagraph-${SUFFIX}.a.run.app`,
    sendExplainMessage: `https://sendexplainmessage-${SUFFIX}.a.run.app`,
    sendBrainstormMessageHTTP: `https://sendbrainstormmessagehttp-${SUFFIX}.a.run.app`,
    checkGrammar: `https://checkgrammar-${SUFFIX}.a.run.app`,
    sendLifeAdviceMessage: `https://sendlifeadvicemessage-${SUFFIX}.a.run.app`,
    sendRecommendationsMessageHTTP: `https://sendrecommendationsmessagehttp-${SUFFIX}.a.run.app`,
    sendTravelMessageHTTP: `https://sendtravelmessagehttp-${SUFFIX}.a.run.app`,
    sendCodeHelperMessage: `https://sendcodehelpermessage-${SUFFIX}.a.run.app`,
    sendSummarizeMessageHTTP: `https://sendsummarizemessagehttp-${SUFFIX}.a.run.app`,
    sendTranslateMessageHTTP: `https://sendtranslatemessagehttp-${SUFFIX}.a.run.app`,
    sendQuickAnswerMessage: `https://sendquickanswermessage-${SUFFIX}.a.run.app`,
    sendPlannerMessageHTTP: `https://sendplannermessagehttp-${SUFFIX}.a.run.app`,
    ensureUserProfile: `https://ensureuserprofile-${SUFFIX}.a.run.app`,
    proxy: `https://proxy-${SUFFIX}.a.run.app`,

    // Gen 1 Functions (Legacy URL format)
    // If you have HTTP triggered Gen 1 functions, they use:
    // https://us-central1-ai-assistant-app-37d7c.cloudfunctions.net/functionName
    onUserCreate: `${CLOUD_BASE_URL}/onUserCreate`,
    syncUserCredits: `${CLOUD_BASE_URL}/syncUserCredits`,
  };

  return urls[functionName] || `${CLOUD_BASE_URL}/${functionName}`;
};

// ============================================
// API ENDPOINTS
// ============================================

export const API_CONFIG = {
  SEND_MESSAGE: getFunctionURL('sendMessage'),
  COOKING_MESSAGE: getFunctionURL('sendCookingMessageHTTP'),
  REWRITE_PARAGRAPH: getFunctionURL('rewriteParagraph'),
  EXPLAIN_MESSAGE: getFunctionURL('sendExplainMessage'),
  BRAINSTORM_MESSAGE: getFunctionURL('sendBrainstormMessageHTTP'),
  CHECK_GRAMMAR: getFunctionURL('checkGrammar'),
  LIFE_ADVICE_MESSAGE: getFunctionURL('sendLifeAdviceMessage'),
  RECOMMENDATIONS_MESSAGE: getFunctionURL('sendRecommendationsMessageHTTP'),
  TRAVEL_MESSAGE: getFunctionURL('sendTravelMessageHTTP'),
  CODE_HELPER_MESSAGE: getFunctionURL('sendCodeHelperMessage'),
  SUMMARIZE_MESSAGE: getFunctionURL('sendSummarizeMessageHTTP'),
  TRANSLATE_MESSAGE: getFunctionURL('sendTranslateMessageHTTP'),
  QUICK_ANSWER_MESSAGE: getFunctionURL('sendQuickAnswerMessage'),
  PLANNER_MESSAGE: getFunctionURL('sendPlannerMessageHTTP'),
  ENSURE_USER_PROFILE: getFunctionURL('ensureUserProfile'),
};

// ============================================
// UNSPLASH CONFIGURATION
// ============================================

export const UNSPLASH_CONFIG = {
  ACCESS_KEY: UNSPLASH_ACCESS_KEY,
  SECRET_KEY: UNSPLASH_SECRET_KEY,
  BASE_URL: 'https://api.unsplash.com',
};

// ============================================
// CONNECTIVITY CHECK
// ============================================

export const checkConnectivity = async (): Promise<void> => {
  if (USE_MOCK_DATA) return;

  const testUrl = `${API_CONFIG.TRANSLATE_MESSAGE}/health`;
  console.log(`📡 [API] Testing Connectivity → ${testUrl}`);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(testUrl, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    console.log(`✅ [API] Connectivity SUCCESS (Status: ${response.status})`);
  } catch (error: any) {
    // Show in our modal UI instead of just console.error
    handleError(error, {
      title: 'API Connection Error',
      message: `Failed to connect to the backend server. ${API_MODE === 'emulator' ? 'Is the Firebase Emulator running?' : 'Please check your internet connection.'}`
    });

    if (API_MODE === 'emulator') {
      console.log('💡 Tip: Ensure Firebase Emulator is running (npm run serve)');
    }
  }
};

// ============================================
// DEBUG LOGS
// ============================================

if (__DEV__) {
  console.log('🔧 [API] Initialized');
  console.log('🎭 [API] Mock Mode:', USE_MOCK_DATA ? 'ON' : 'OFF');
  console.log('🌍 [API] Environment:', API_MODE.toUpperCase());
  console.log('🔗 [API] Base Endpoint:', API_MODE === 'production' ? 'Firebase Cloud' : EMULATOR_BASE_URL);
}

