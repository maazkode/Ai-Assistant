/**
 * Firebase Cloud Functions - Main Entry Point
 * AI Assistant App Backend
 */

// Load .env for local dev — fails silently in production (expected)
try { require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') }); } catch (_) { }
const { setGlobalOptions } = require('firebase-functions/v2');
const { onCall, onRequest } = require('firebase-functions/v2/https');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const functionsV1 = require('firebase-functions/v1');
const cors = require('cors')({ origin: true });
const express = require('express');

// Set global options for region and cost control
setGlobalOptions({
  region: 'us-central1',
  maxInstances: 10
});

// Initialize Firebase Admin
const { admin } = require('./src/config/firebase.config');

// Import controllers — wrapped so a single bad require doesn't crash the entire container
let chatController, cookingController, rewriteController, explainController,
  brainstormController, grammarController, lifeAdviceController, recommendationsController,
  travelController, codeHelperController, quickAnswerController, summarizeController,
  translatorController, userController, plannerController;

const safeRequire = (label, path) => {
  try {
    const mod = require(path);
    console.log(`✅ Loaded controller: ${label}`);
    return mod;
  } catch (err) {
    console.error(`❌ Failed to load controller: ${label} ->`, err.message);
    return undefined;
  }
};

chatController = safeRequire('chat', './src/controllers/chat.controller');
cookingController = safeRequire('cooking', './src/controllers/cooking.controller');
rewriteController = safeRequire('rewrite', './src/controllers/rewrite.controller');
explainController = safeRequire('explain', './src/controllers/explain.controller');
brainstormController = safeRequire('brainstorm', './src/controllers/brainstorm.controller');
grammarController = safeRequire('grammar', './src/controllers/grammar.controller');
lifeAdviceController = safeRequire('lifeAdvice', './src/controllers/lifeAdvice.controller');
recommendationsController = safeRequire('recommendations', './src/controllers/recommendations.controller');
travelController = safeRequire('travel', './src/controllers/travel.controller');
codeHelperController = safeRequire('codeHelper', './src/controllers/codeHelper.controller');
quickAnswerController = safeRequire('quickAnswer', './src/controllers/quickAnswer.controller');
summarizeController = safeRequire('summarize', './src/controllers/summarize.controller');
translatorController = safeRequire('translator', './src/controllers/translator.controller');
userController = safeRequire('user', './src/controllers/user.controller');
plannerController = safeRequire('planner', './src/controllers/planner.controller');
/**
 * Callable Function: Send Message
 * Used for simple request-response chat without streaming
 * Can be called directly from React Native app using Firebase Functions SDK
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendMessage')({ 
 *   message: 'Hello', 
 *   conversationHistory: [] 
 * });
 */
exports.sendMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await chatController.sendMessage(request.data, request);
  }
);

// exports.ensureUserProfile = onCall(...) -> DEPRECATED, handled by handleUserSignIn() in frontend


exports.grantDailyReward = onCall(
  {
    timeoutSeconds: 60,
    memory: '256MiB',
  },
  async (request) => {
    return await userController.grantDailyReward(request.data, request);
  }
);

exports.grantAdReward = onCall(
  {
    timeoutSeconds: 60,
    memory: '256MiB',
  },
  async (request) => {
    return await userController.grantAdReward(request.data, request);
  }
);

exports.useCredit = onCall(
  {
    timeoutSeconds: 60,
    memory: '256MiB',
  },
  async (request) => {
    return await userController.useCredit(request.data, request);
  }
);

exports.deleteUserAccount = onCall(
  {
    timeoutSeconds: 60,
    memory: '256MiB',
  },
  async (request) => {

    console.log("🔥🔥🔥 DELETE FUNCTION HIT 🔥🔥🔥");

    // ✅ FIX: AUTH CHECK (THIS WAS MISSING)
    if (!request.auth) {
      throw new Error("UNAUTHENTICATED: No Firebase Auth context");
    }

    const uid = request.auth.uid;

    console.log("🧑 UID FROM AUTH:", uid);

    return await userController.deleteUserAccount(
      { uid },   // ✅ FORCE SAFE INPUT
      request
    );
  }
);

/**
 * Callable Function: Send Life Advice Message
 * Specialized function for life advice with empathetic persona
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendLifeAdviceMessage')({ 
 *   message: 'I feel stressed', 
 *   conversationHistory: [] 
 * });
 */
exports.sendLifeAdviceMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await lifeAdviceController.sendLifeAdviceMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Cooking Message
 * Specialized function for cooking-related queries with optimized prompts
 * Strictly enforces cooking-only context
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendCookingMessage')({ 
 *   message: 'How do I make pasta?', 
 *   conversationHistory: [] 
 * });
 */
exports.sendCookingMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await cookingController.sendCookingMessage(request.data, request);
  }
);

/**
 * Callable Function: Rewrite Paragraph
 * Intelligent text rewriting with automatic context detection
 * Detects and adapts to email, chat, or general text contexts
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('rewriteParagraph')({ 
 *   message: 'Text to rewrite', 
 *   conversationHistory: [] 
 * });
 * 
 * Returns: { message: string, type: 'email'|'chat'|'text' }
 */
exports.rewriteParagraph = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await rewriteController.rewriteParagraph(request.data, request);
  }
);

/**
 * Callable Function: Send Explain Message
 * Specialized function for explaining complex topics in simple terms
 * Adapts explanation depth based on user's question complexity
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendExplainMessage')({ 
 *   message: 'Explain quantum computing', 
 *   conversationHistory: [] 
 * });
 * 
 * Returns: { message: string }
 */
exports.sendExplainMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await explainController.sendExplainMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Brainstorm Message
 * Specialized function for brainstorming and creative idea generation
 * Helps users explore possibilities and generate creative solutions
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendBrainstormMessage')({ 
 *   message: 'Help me name my new podcast', 
 *   conversationHistory: [] 
 * });
 * 
 * Returns: { message: string }
 */
exports.sendBrainstormMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await brainstormController.sendBrainstormMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Code Helper Message
 * Specialized function for code generation, debugging, and explanation
 * Supports three modes: Generate, Fix, and Explain
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendCodeHelperMessage')({ 
 *   message: 'Generate a function to reverse a string', 
 *   conversationHistory: [],
 *   category: 'Generate' // 'Generate', 'Fix', or 'Explain'
 * });
 * 
 * Returns: { message: string, category: string }
 */
exports.sendCodeHelperMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await codeHelperController.sendCodeHelperMessage(request.data, request);
  }
);

/**
 * Callable Function: Check Grammar
 * Specialized function for grammar checking with different writing modes
 * Provides detailed grammar corrections with explanations
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('checkGrammar')({ 
 *   message: 'Text to check', 
 *   mode: 'general' // 'general', 'professional', 'academic', 'casual'
 * });
 * 
 * Returns: { correctedText: string, corrections: Array<{original, corrected, type}> }
 */
exports.checkGrammar = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await grammarController.checkGrammar(request.data, request);
  }
);

/**
 * Callable Function: Send Recommendations Message
 * Specialized function for movie, book, food, and travel recommendations
 * Returns structured recommendations with images
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendRecommendationsMessage')({ 
 *   message: 'Can you recommend some sci-fi movies?', 
 *   conversationHistory: [],
 *   category: 'Movies'
 * });
 * 
 * Returns: { message: string, recommendations: Array, type: string }
 */
exports.sendRecommendationsMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await recommendationsController.sendRecommendationsMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Travel Message
 * Specialized function for travel itinerary planning
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendTravelMessage')({ 
 *   message: 'Plan a trip to Paris', 
 *   conversationHistory: [] 
 * });
 */
exports.sendTravelMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await travelController.sendTravelMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Planner Message
 * Specialized function for structured planning
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendPlannerMessage')({ 
 *   message: 'Make a diet plan', 
 *   conversationHistory: [] 
 * });
 */
exports.sendPlannerMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await plannerController.sendPlannerMessage(request.data, request);
  }
);

/**
 * Callable Function: Send Quick Answer Message
 * Specialized function for direct, factual, and concise answers
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('sendQuickAnswerMessage')({ 
 *   message: 'Capital of France?', 
 *   conversationHistory: [] 
 * });
 */
exports.sendQuickAnswerMessage = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await quickAnswerController.sendQuickAnswerMessage(request.data, request);
  }
);

/**
 * Callable Function: Translate
 * Specialized function for translating text between languages
 * 
 * Usage from React Native:
 * const result = await functions().httpsCallable('translate')({ 
 *   message: 'Hello', 
 *   fromLanguage: 'English',
 *   toLanguage: 'French',
 *   conversationHistory: [] 
 * });
 */
exports.translate = onCall(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  async (request) => {
    return await translatorController.translate(request.data, request);
  }
);

/**
 * HTTP Function: Send Message with Streaming
 * Supports Server-Sent Events (SSE) for real-time streaming responses
 * 
 * Usage from React Native:
 * Use EventSource or similar library to connect to this endpoint
 * POST to: https://<region>-<project-id>.cloudfunctions.net/sendMessageStream
 * Body: { message: 'Hello', conversationHistory: [] }
 */
const app = express();
app.use(cors);
app.use(express.json());

// Chat routes
app.post('/chat/stream', (req, res) => chatController.sendMessageStream(req, res));
app.get('/health', (req, res) => chatController.healthCheck(req, res));
app.get('/grammar/health', (req, res) => grammarController.healthCheck(req, res));

exports.sendMessageStream = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  app
);

/**
 * HTTP Function: Send Brainstorm Message
 * Direct HTTP endpoint for brainstorm requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendBrainstormMessageHTTP
 * Body: { message: 'Help me name my podcast', conversationHistory: [] }
 * Or: { data: { message: '...', conversationHistory: [] } }
 */
const brainstormApp = express();
brainstormApp.use(cors);
brainstormApp.use(express.json());

brainstormApp.post('/', (req, res) => brainstormController.sendBrainstormMessageHTTP(req, res));
brainstormApp.get('/health', (req, res) => brainstormController.healthCheck(req, res));

exports.sendBrainstormMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  brainstormApp
);

/**
 * HTTP Function: Send Cooking Message
 * Direct HTTP endpoint for cooking requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendCookingMessageHTTP
 * Body: { message: 'How do I make pasta?', conversationHistory: [] }
 * Or: { data: { message: '...', conversationHistory: [] } }
 */
const cookingApp = express();
cookingApp.use(cors);
cookingApp.use(express.json());

cookingApp.post('/', (req, res) => cookingController.sendCookingMessageHTTP(req, res));
cookingApp.get('/health', (req, res) => cookingController.healthCheck(req, res));

exports.sendCookingMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  cookingApp
);

/**
 * HTTP Function: Send Recommendations Message
 * Direct HTTP endpoint for recommendations requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendRecommendationsMessageHTTP
 * Body: { message: 'Recommend sci-fi movies', conversationHistory: [], category: 'Movies' }
 * Or: { data: { message: '...', conversationHistory: [], category: 'Movies' } }
 */
const recommendationsApp = express();
recommendationsApp.use(cors);
recommendationsApp.use(express.json());

recommendationsApp.post('/', (req, res) => recommendationsController.sendRecommendationsMessageHTTP(req, res));
recommendationsApp.get('/health', (req, res) => recommendationsController.healthCheck(req, res));

exports.sendRecommendationsMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  recommendationsApp
);

/**
 * HTTP Function: Send Travel Message
 * Direct HTTP endpoint for travel itinerary planning requests
 * 
 * Usage from React Native:
 * POST to: http://\u003chost\u003e:\u003cport\u003e/\u003cproject-id\u003e/us-central1/sendTravelMessageHTTP
 * Body: { message: 'Plan a 3-day trip to Dubai', conversationHistory: [] }
 * Or: { data: { message: '...', conversationHistory: [] } }
 */
const travelApp = express();
travelApp.use(cors);
travelApp.use(express.json());

travelApp.post('/', (req, res) => travelController.sendTravelMessageHTTP(req, res));
travelApp.get('/health', (req, res) => travelController.healthCheck(req, res));

exports.sendTravelMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  travelApp
);

/**
 * HTTP Function: Send Planner Message
 * Direct HTTP endpoint for planner requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendPlannerMessageHTTP
 * Body: { message: 'Plan a 4-week workout', conversationHistory: [] }
 * Or: { data: { message: '...', conversationHistory: [] } }
 */
const plannerApp = express();
plannerApp.use(cors);
plannerApp.use(express.json());

plannerApp.post('/', (req, res) => plannerController.sendPlannerMessageHTTP(req, res));
plannerApp.get('/health', (req, res) => plannerController.healthCheck(req, res));

exports.sendPlannerMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  plannerApp
);

/**
 * HTTP Function: Send Summarize Message

 * Direct HTTP endpoint for summarize requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendSummarizeMessageHTTP
 * Body: { message: 'Text to summarize...', conversationHistory: [] }
 */
const summarizeApp = express();
summarizeApp.use(cors);
summarizeApp.use(express.json());

summarizeApp.post('/', (req, res) => summarizeController.sendSummarizeMessageHTTP(req, res));
summarizeApp.get('/health', (req, res) => summarizeController.healthCheck(req, res));

// Fix: use the express app so CORS + body-parsing middleware apply correctly
exports.sendSummarizeMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  summarizeApp
);

/**
 * HTTP Function: Send Translate Message
 * Direct HTTP endpoint for translate requests
 * 
 * Usage from React Native:
 * POST to: http://<host>:<port>/<project-id>/us-central1/sendTranslateMessageHTTP
 * Body: { message: 'Hello', fromLanguage: 'English', toLanguage: 'French', conversationHistory: [] }
 */
const translateApp = express();
translateApp.use(cors);
translateApp.use(express.json());

translateApp.post('/', (req, res) => translatorController.sendTranslateMessageHTTP(req, res));
translateApp.get('/health', (req, res) => translatorController.healthCheck(req, res));

exports.sendTranslateMessageHTTP = onRequest(
  {
    timeoutSeconds: 540,
    memory: '512MiB',
  },
  translateApp
);

console.log('Registered sendTranslateMessageHTTP endpoint');

console.log('Registered sendSummarizeMessageHTTP endpoint');

// exports.onUserCreate = ... -> DEPRECATED, handled by handleUserSignIn() in frontend

/**
 * Firestore Trigger: Sync User Credits
 * Automatically keeps totalCredits = freeCredits + paidCredits
 * Triggers on any change to the user document.
 */
exports.syncUserCredits = functionsV1.region('us-central1').firestore
  .document('users/{userId}')
  .onWrite(async (change, context) => {
    console.log(`🔥 [Trigger] syncUserCredits firing for UID: ${context.params.userId}`);
    return await userController.syncUserCredits(change, context);
  });

/**
 * HTTP Proxy Endpoints for Emulator Access
 * Allows external devices to access Auth and Firestore through one ngrok URL
 */

// Create Express app for proxy endpoints
const proxyApp = express();
proxyApp.use(cors);
proxyApp.use(express.json());

/**
 * GET /getUserProfile?uid=<uid>
 * Fetches a user profile from Firestore emulator
 */
proxyApp.get('/getUserProfile', async (req, res) => {
  const { uid } = req.query;

  console.log(`[PROXY] getUserProfile requested for uid: ${uid}`);

  if (!uid) {
    console.error('[PROXY] Error: uid parameter is missing');
    return res.status(400).json({
      error: 'Missing uid parameter',
      message: 'Please provide uid as a query parameter'
    });
  }

  try {
    const db = admin.firestore();
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      console.log(`[PROXY] User profile not found for uid: ${uid}`);
      return res.status(404).json({
        error: 'User not found',
        message: `No user document found for uid: ${uid}`
      });
    }

    const userData = userDoc.data();
    console.log(`[PROXY] User profile fetched successfully for uid: ${uid}`);

    return res.status(200).json({
      success: true,
      data: userData
    });
  } catch (error) {
    console.error('[PROXY] Error fetching user profile:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch user profile from Firestore emulator',
      details: error.message
    });
  }
});

/**
 * GET /getUsers
 * Fetches all users from Firestore emulator
 */
proxyApp.get('/getUsers', async (req, res) => {
  console.log('[PROXY] getUsers requested');

  try {
    const db = admin.firestore();
    const usersSnapshot = await db.collection('users').get();

    if (usersSnapshot.empty) {
      console.log('[PROXY] No users found in Firestore');
      return res.status(200).json({
        success: true,
        data: [],
        count: 0
      });
    }

    const users = [];
    usersSnapshot.forEach(doc => {
      users.push({
        uid: doc.id,
        ...doc.data()
      });
    });

    console.log(`[PROXY] Firestore users fetched: ${users.length} users`);

    return res.status(200).json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('[PROXY] Error fetching users:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch users from Firestore emulator',
      details: error.message
    });
  }
});

/**
 * POST /createUser
 * Creates a new user document in Firestore emulator
 * Body: { uid, email, credits? }
 */
proxyApp.post('/createUser', async (req, res) => {
  const { uid, email, credits } = req.body;

  console.log(`[PROXY] createUser requested for uid: ${uid}`);

  if (!uid) {
    console.error('[PROXY] Error: uid is missing in request body');
    return res.status(400).json({
      error: 'Missing uid',
      message: 'Please provide uid in the request body'
    });
  }

  try {
    const db = admin.firestore();
    const userRef = db.collection('users').doc(uid);

    // Check if user already exists
    const existingUser = await userRef.get();
    if (existingUser.exists) {
      console.log(`[PROXY] User already exists for uid: ${uid}`);
      return res.status(409).json({
        error: 'User already exists',
        message: `User document already exists for uid: ${uid}`,
        data: existingUser.data()
      });
    }

    // Create new user document
    const userData = {
      uid,
      email: email || null,
      credits: credits || {
        free: 2,
        paid: 0,
        total: 2
      },
      isPaidUser: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await userRef.set(userData);
    console.log(`[PROXY] User created successfully for uid: ${uid}`);

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userData
    });
  } catch (error) {
    console.error('[PROXY] Error creating user:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create user in Firestore emulator',
      details: error.message
    });
  }
});

/**
 * POST /updateUser
 * Updates an existing user document in Firestore emulator
 * Body: { uid, ...updateFields }
 */
proxyApp.post('/updateUser', async (req, res) => {
  const { uid, ...updateFields } = req.body;

  console.log(`[PROXY] updateUser requested for uid: ${uid}`);

  if (!uid) {
    console.error('[PROXY] Error: uid is missing in request body');
    return res.status(400).json({
      error: 'Missing uid',
      message: 'Please provide uid in the request body'
    });
  }

  try {
    const db = admin.firestore();
    const userRef = db.collection('users').doc(uid);

    // Check if user exists
    const existingUser = await userRef.get();
    if (!existingUser.exists) {
      console.log(`[PROXY] User not found for uid: ${uid}`);
      return res.status(404).json({
        error: 'User not found',
        message: `No user document found for uid: ${uid}`
      });
    }

    // Update user document
    const updateData = {
      ...updateFields,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    // Don't allow updating uid
    delete updateData.uid;

    await userRef.update(updateData);
    console.log(`[PROXY] User updated successfully for uid: ${uid}`);

    // Fetch updated user data
    const updatedUser = await userRef.get();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser.data()
    });
  } catch (error) {
    console.error('[PROXY] Error updating user:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update user in Firestore emulator',
      details: error.message
    });
  }
});

/**
 * GET /health-proxy
 * Health check for proxy endpoints
 */
proxyApp.get('/health-proxy', (req, res) => {
  console.log('[PROXY] Health check requested');
  res.status(200).json({
    status: 'ok',
    message: 'Proxy endpoints are running',
    timestamp: new Date().toISOString(),
    emulators: {
      auth: 'localhost:9099',
      firestore: 'localhost:8080',
      functions: 'localhost:5001'
    }
  });
});

// Export the proxy app as a Cloud Function
exports.proxy = onRequest(
  {
    timeoutSeconds: 60,
    memory: '256MiB',
  },
  proxyApp
);

console.log('✅ Proxy endpoints registered:');
console.log('   GET  /proxy/getUserProfile?uid=<uid>');
console.log('   GET  /proxy/getUsers');
console.log('   POST /proxy/createUser');
console.log('   POST /proxy/updateUser');
console.log('   GET  /proxy/health-proxy');

console.log('Firebase Functions initialized successfully');
