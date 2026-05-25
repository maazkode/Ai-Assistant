/**
 * Firebase Crashlytics Service
 * 
 * Provides centralized crash reporting and logging functionality using modular API
 */

import {
    getCrashlytics,
    setCrashlyticsCollectionEnabled,
    log,
    setUserId,
    setAttribute,
    recordError,
    crash
} from '@react-native-firebase/crashlytics';

class CrashlyticsService {
    private crashlytics = getCrashlytics();

    /**
     * Initialize Crashlytics
     * Enables automatic crash collection
     */
    async initialize(): Promise<void> {
        try {
            // Enable Crashlytics collection using modular API
            await setCrashlyticsCollectionEnabled(this.crashlytics, true);

            // Log app start
            log(this.crashlytics, 'App started successfully');
            console.log('[Crashlytics] Initialized successfully');
        } catch (error) {
            console.log('[Crashlytics] Initialization error:', error);
        }
    }

    /**
     * Set user identifier for crash reports
     * @param userId - Unique user identifier
     */
    setUserId(userId: string): void {
        try {
            setUserId(this.crashlytics, userId);
            console.log('[Crashlytics] User ID set:', userId);
        } catch (error) {
            console.log('[Crashlytics] Error setting user ID:', error);
        }
    }

    /**
     * Set custom attributes for crash reports
     * @param key - Attribute key
     * @param value - Attribute value
     */
    setAttribute(key: string, value: string): void {
        try {
            setAttribute(this.crashlytics, key, value);
            console.log(`[Crashlytics] Attribute set: ${key} = ${value}`);
        } catch (error) {
            console.log('[Crashlytics] Error setting attribute:', error);
        }
    }

    /**
     * Log a message to Crashlytics
     * @param message - Message to log
     */
    log(message: string): void {
        try {
            log(this.crashlytics, message);
            console.log('[Crashlytics] Logged:', message);
        } catch (error) {
            console.log('[Crashlytics] Error logging message:', error);
        }
    }

    /**
     * Record a non-fatal error
     * @param error - Error object to record
     * @param context - Additional context for the error
     */
    recordError(error: Error, context?: string): void {
        try {
            if (context) {
                log(this.crashlytics, context);
            }
            recordError(this.crashlytics, error);
            console.log('[Crashlytics] Error recorded:', error.message);
        } catch (err) {
            console.log('[Crashlytics] Error recording error:', err);
        }
    }

    /**
     * Force a crash (for testing purposes only)
     * WARNING: This will crash the app immediately!
     */
    crash(): void {
        console.log('[Crashlytics] Forcing crash for testing...');
        crash(this.crashlytics);
    }

    /**
     * Test Crashlytics by throwing a caught error
     * This is safer than crash() for testing
     */
    testCrashlytics(): void {
        try {
            throw new Error('Test error from Crashlytics service');
        } catch (error) {
            if (error instanceof Error) {
                this.recordError(error, 'This is a test error to verify Crashlytics integration');
            }
        }
    }
}

// Export singleton instance
export default new CrashlyticsService();
