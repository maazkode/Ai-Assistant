/**
 * QUICK START: Add Crashlytics Test Button to HomeScreen
 * ========================================================
 * 
 * Follow these steps to quickly test Crashlytics in your app:
 */

// STEP 1: Open HomeScreen.tsx and add this import at the top:
import crashlyticsService from '../services/crashlytics.service';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// STEP 2: Add this test button component anywhere in your HomeScreen render method:
{
    __DEV__ && (
        <TouchableOpacity
            style={{
                position: 'absolute',
                bottom: 100,
                right: 20,
                backgroundColor: '#FF5722',
                padding: 16,
                borderRadius: 8,
                elevation: 5,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            }}
            onPress={() => {
                // Test non-fatal error (safe - won't crash)
                crashlyticsService.testCrashlytics();
                console.log('✅ Test error sent to Firebase Crashlytics!');
                alert('Test error logged! Check Firebase Console in 1-2 minutes.');
            }}
        >
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 14 }}>
                🔥 Test Crashlytics
            </Text>
        </TouchableOpacity>
    )
}

// STEP 3: Run the app and press the button

// STEP 4: Check Firebase Console:
// 1. Go to https://console.firebase.google.com
// 2. Select your project: ai-assistant-app-37d7c
// 3. Click "Crashlytics" in the left menu
// 4. Wait 1-2 minutes and refresh
// 5. You should see the test error appear!

// ========================================================
// ALTERNATIVE: Test with a fatal crash (⚠️ CAREFUL!)
// ========================================================
// This will actually CRASH the app to test fatal crash reporting

{
    __DEV__ && (
        <TouchableOpacity
            style={{
                position: 'absolute',
                bottom: 40,
                right: 20,
                backgroundColor: '#D32F2F',
                padding: 16,
                borderRadius: 8,
            }}
            onPress={() => {
                // Wait 1 second, then crash
                setTimeout(() => {
                    crashlyticsService.crash();
                }, 1000);
            }}
        >
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                💥 CRASH (Test Only!)
            </Text>
        </TouchableOpacity>
    )
}

// After the crash:
// 1. App will close immediately
// 2. Restart the app
// 3. Wait 1-2 minutes
// 4. Check Firebase Crashlytics → Crashes tab
// 5. You'll see the crash report with full stack trace!

// ========================================================
// PRODUCTION USAGE
// ========================================================
// Remove the test buttons above before production
// The crashlytics service is already set up and will:
// ✅ Automatically log all JavaScript errors
// ✅ Capture native crashes
// ✅ Send reports to Firebase

// You can also manually log errors anywhere in your app:

// Example 1: Log user actions
crashlyticsService.log('User clicked premium upgrade button');

// Example 2: Track error in API call
try {
    await fetchData();
} catch (error) {
    crashlyticsService.recordError(
        error as Error,
        'Failed to fetch user data from API'
    );
}

// Example 3: Set user context after login
crashlyticsService.setUserId(user.uid);
crashlyticsService.setAttribute('subscription', 'premium');
crashlyticsService.setAttribute('app_version', '1.0.0');

// ========================================================
// That's it! You're ready to use Crashlytics! 🚀
// ========================================================

