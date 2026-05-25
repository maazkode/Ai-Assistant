/**
 * FIREBASE CRASHLYTICS - QUICK TEST SNIPPETS
 * ===========================================
 * 
 * Copy and paste these snippets into any component to quickly test Crashlytics.
 * Make sure to import the service first:
 * 
 * import crashlyticsService from './src/services/crashlytics.service';
 */

// ============================================
// TEST 1: Log a Non-Fatal Error (Safe)
// ============================================
// This logs an error without crashing the app
// Good for testing that Crashlytics is receiving data

crashlyticsService.testCrashlytics();


// ============================================
// TEST 2: Log a Custom Message
// ============================================
// Logs a custom message to Crashlytics

crashlyticsService.log('Testing Crashlytics integration - all systems go!');


// ============================================
// TEST 3: Set User Attributes
// ============================================
// Set custom attributes that will appear with crash reports

crashlyticsService.setUserId('user_12345');
crashlyticsService.setAttribute('environment', 'development');
crashlyticsService.setAttribute('feature', 'crashlytics_test');


// ============================================
// TEST 4: Record a Custom Error
// ============================================
// Manually record an error with context

try {
    // Some risky operation
    throw new Error('This is a test error');
} catch (error) {
    if (error instanceof Error) {
        crashlyticsService.recordError(
            error,
            'Context: Testing custom error recording'
        );
    }
}


// ============================================
// TEST 5: Force a Fatal Crash (⚠️ DANGER)
// ============================================
// WARNING: This WILL crash your app immediately!
// Only use this to verify fatal crash reporting works
// After the crash, restart the app and check Firebase Console

// UNCOMMENT TO USE (BE CAREFUL!):
// crashlyticsService.crash();


// ============================================
// TEST 6: Inside a Button Component
// ============================================
// Example of how to add test button to any screen

/*
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import crashlyticsService from './src/services/crashlytics.service';

const TestCrashlyticsButton = () => (
  <TouchableOpacity
    style={styles.testButton}
    onPress={() => {
      crashlyticsService.testCrashlytics();
      console.log('Test error sent to Crashlytics');
    }}
  >
    <Text style={styles.testButtonText}>
      Test Crashlytics
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  testButton: {
    backgroundColor: '#FF5722',
    padding: 12,
    borderRadius: 8,
    margin: 16,
  },
  testButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default TestCrashlyticsButton;
*/


// ============================================
// HOW TO VERIFY IT'S WORKING
// ============================================
/*
1. Run any of the test snippets above
2. Wait 1-2 minutes for data to sync
3. Open Firebase Console (https://console.firebase.google.com)
4. Navigate to: Your Project → Crashlytics
5. You should see the test errors/events appear

For fatal crashes:
- The crash will appear on the next app launch
- Check the "Crashes" tab in Firebase Crashlytics
- You'll see stack traces, device info, and custom attributes

For non-fatal errors:
- Check the "Non-fatals" tab
- You'll see logged errors with full context

Note: In debug mode, some crashes might not be sent immediately.
For best results, test on a release build.
*/


// ============================================
// INTEGRATION CHECKLIST
// ============================================
/*
✅ Package installed: @react-native-firebase/crashlytics
✅ Android: firebase-crashlytics-gradle plugin applied
✅ iOS: FirebaseCrashlytics imported in AppDelegate
✅ Crashlytics service created and initialized
✅ Global error handler set up in App.tsx
✅ Auto-logging enabled for all JS errors

You're all set! 🎉
*/
