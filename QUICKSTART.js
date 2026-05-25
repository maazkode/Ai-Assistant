/**
 * QUICK START GUIDE - Firebase Functions Backend
 * =============================================
 * 
 * STEP 1: Add OpenAI API Key
 * ---------------------------
 * Edit this file and replace YOUR_OPENAI_API_KEY_HERE with your actual key:
 * Line 7: apiKey: 'sk-your-actual-openai-api-key-here'
 * 
 * Get your API key from: https://platform.openai.com/api-keys
 * 
 * 
 * STEP 2: Test Locally (Optional)
 * --------------------------------
 * cd functions
 * npm run serve
 * 
 * This starts Firebase emulator at http://localhost:5001
 * 
 * To use emulator in React Native app:
 * Edit src/services/firebase.service.ts and uncomment:
 * this.functions.useEmulator('localhost', 5001);
 * 
 * 
 * STEP 3: Deploy to Firebase
 * ---------------------------
 * cd functions
 * npm run deploy
 * 
 * This deploys both functions:
 * - sendMessage (callable function)
 * - sendMessageStream (HTTP function with SSE)
 * 
 * 
 * STEP 4: Configure Mobile App
 * -----------------------------
 * iOS:
 * 1. Download GoogleService-Info.plist from Firebase Console
 * 2. Copy to ios/AIAssistantApp/
 * 3. Run: cd ios && pod install && cd ..
 * 4. Run: npx react-native run-ios
 * 
 * Android:
 * 1. Download google-services.json from Firebase Console
 * 2. Copy to android/app/
 * 3. Run: npx react-native run-android
 * 
 * 
 * STEP 5: Test the Chat
 * ----------------------
 * 1. Open the app on your device/simulator
 * 2. Navigate to chat screen
 * 3. Send a message
 * 4. You should see AI response from OpenAI!
 * 
 * 
 * TROUBLESHOOTING
 * ---------------
 * 
 * Issue: "OpenAI API Error"
 * Solution: Check API key is correct and account has credits
 * 
 * Issue: "Failed to send message"
 * Solution: Check Firebase config files are added correctly
 * 
 * Issue: Functions not deploying
 * Solution: Run 'firebase login' and ensure project is selected
 * 
 * Issue: iOS/Android build errors
 * Solution: See FIREBASE_SETUP.md for detailed steps
 * 
 * 
 * VIEW LOGS
 * ---------
 * Firebase Functions: cd functions && npm run logs
 * React Native iOS: npx react-native log-ios
 * React Native Android: npx react-native log-android
 * 
 * 
 * BACKEND STRUCTURE
 * -----------------
 * functions/
 * ├── src/
 * │   ├── config/
 * │   │   ├── firebase.config.js      # Firebase Admin setup
 * │   │   └── openai.config.js        # OpenAI configuration ⚠️ ADD API KEY HERE
 * │   ├── services/
 * │   │   └── openai.service.js       # OpenAI API integration
 * │   ├── controllers/
 * │   │   └── chat.controller.js      # Chat business logic
 * │   ├── middleware/
 * │   │   └── validation.middleware.js # Request validation
 * │   └── utils/
 * │       └── helpers.js              # Helper functions
 * ├── index.js                        # Main entry point
 * └── package.json                    # Dependencies
 * 
 * 
 * FRONTEND STRUCTURE
 * ------------------
 * src/
 * ├── screens/
 * │   └── ChatScreen.tsx              # Main chat interface
 * └── services/
 *     └── firebase.service.ts         # Firebase Functions client
 * 
 * 
 * COST OPTIMIZATION
 * -----------------
 * Current settings use gpt-4o-mini which is cost-effective.
 * Each message costs approximately $0.0001-0.001
 * 
 * To change model, edit functions/src/config/openai.config.js:
 * model: 'gpt-3.5-turbo'  // Cheaper, faster
 * model: 'gpt-4'          // More capable, more expensive
 * 
 * 
 * SECURITY NOTES
 * --------------
 * ⚠️  Never commit API keys to git
 * ⚠️  Use environment variables in production
 * ⚠️  Add Firebase Authentication for production
 * ⚠️  Implement rate limiting per user
 * 
 * 
 * FOR PRODUCTION
 * --------------
 * 1. Use Firebase Functions config for API key:
 *    firebase functions:config:set openai.api_key="sk-xxx"
 * 
 * 2. Enable Firebase Authentication
 * 
 * 3. Add rate limiting
 * 
 * 4. Set up monitoring and alerts
 * 
 * 5. Configure proper CORS
 * 
 * 
 * DOCUMENTATION
 * -------------
 * Backend: See functions/README.md
 * Firebase Setup: See FIREBASE_SETUP.md
 * OpenAI Docs: https://platform.openai.com/docs
 * Firebase Docs: https://firebase.google.com/docs/functions
 */

console.log('See functions/src/config/openai.config.js to add your OpenAI API key');
console.log('Then run: cd functions && npm run deploy');
