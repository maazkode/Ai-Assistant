import { getApp, FirebaseApp } from '@react-native-firebase/app';
import { getAuth, FirebaseAuthTypes } from '@react-native-firebase/auth';
import { getFirestore, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { getFunctions, FirebaseFunctionsTypes } from '@react-native-firebase/functions';

/**
 * Initializes Firebase App and Services using modular API.
 * React Native Firebase automatically initializes the default app from native config.
 * We retrieve the initialized app and create service instances.
 * 
 * Note: Analytics and Crashlytics use their own modular getAnalytics() and getCrashlytics()
 * functions in their respective services, so they are not exported from here.
 */
let app: FirebaseApp | undefined;
let authInstance: FirebaseAuthTypes.Module | undefined;
let firestoreInstance: FirebaseFirestoreTypes.Module | undefined;
let functionsInstance: FirebaseFunctionsTypes.Module | undefined;

try {
    // Get the default app that was initialized by native code
    app = getApp();
    console.log('[Firebase] Successfully retrieved default app');
} catch (error) {
    console.log('[Firebase] Failed to get default app. Make sure google-services.json is configured:', error);
}

// Initialize services only if app is available
if (app) {
    try {
        authInstance = getAuth(app);
        console.log('[Firebase] Auth initialized');
    } catch (error) {
        console.log('[Firebase] Failed to initialize Auth:', error);
    }

    try {
        firestoreInstance = getFirestore(app);
        console.log('[Firebase] Firestore initialized');
    } catch (error) {
        console.log('[Firebase] Failed to initialize Firestore:', error);
    }

    try {
        functionsInstance = getFunctions(app);
        console.log('[Firebase] Functions initialized');
    } catch (error) {
        console.log('[Firebase] Failed to initialize Functions:', error);
    }
} else {
    console.log('[Firebase] Cannot initialize services - app is undefined');
}

// Export instances as named exports
export {
    authInstance,
    firestoreInstance,
    functionsInstance,
};

export default app;
