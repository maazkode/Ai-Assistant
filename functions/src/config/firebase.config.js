const admin = require('firebase-admin');

// Initialize Firebase Admin
admin.initializeApp();

// ============================================
// EMULATOR CONFIGURATION
// ============================================
// Automatically connect to Firebase emulators when running locally
// This ensures all Firestore and Auth operations go through emulators

const isEmulator = process.env.FUNCTIONS_EMULATOR === 'true';

if (isEmulator) {
  console.log('🔧 Running in Firebase Emulators mode');

  // Set Firestore emulator host
  process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
  console.log('   Firestore Emulator: localhost:8080');

  // Set Auth emulator host
  process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
  console.log('   Auth Emulator: localhost:9099');

  // Confirm the emulator is connected
  const db = admin.firestore();
  db.settings({
    host: 'localhost:8080',
    ssl: false
  });

  console.log('✅ Firebase Admin SDK configured for emulators');
} else {
  console.log('🌍 Running in PRODUCTION mode');
}

// Firebase configuration
const FIREBASE_CONFIG = {
  region: 'us-central1', // Change based on your preferred region
  timeoutSeconds: 540, // Maximum timeout for functions
  memory: '512MB', // Memory allocation
};

module.exports = {
  admin,
  FIREBASE_CONFIG,
};
