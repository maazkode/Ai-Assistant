/**
 * Firebase Analytics Service
 * 
 * Provides centralized analytics tracking functionality using modular API
 */

import {
    getAnalytics,
    setAnalyticsCollectionEnabled,
    logEvent,
    setUserId,
    setUserProperty,
} from '@react-native-firebase/analytics';
import { handleError } from '../utils/errorHandler';

class AnalyticsService {
    private analytics = getAnalytics();

    /**
     * Initialize Analytics
     * Enables automatic screen tracking
     */
    async initialize(): Promise<void> {
        try {
            // Enable analytics collection using modular API
            await setAnalyticsCollectionEnabled(this.analytics, true);
            console.log('[Analytics] Initialized successfully');
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }

    /**
     * Log a custom event
     * @param eventName - Name of the event
     * @param params - Event parameters
     */
    async logEvent(eventName: string, params?: { [key: string]: any }): Promise<void> {
        try {
            await logEvent(this.analytics, eventName, params);
            console.log(`[Analytics] Event logged: ${eventName}`, params);
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }

    /**
     * Log screen view
     * @param screenName - Name of the screen
     * @param screenClass - Class/component name of the screen
     */
    async logScreenView(screenName: string, screenClass?: string): Promise<void> {
        try {
            await logEvent(this.analytics, 'screen_view', {
                screen_name: screenName,
                screen_class: screenClass || screenName,
            });
            console.log(`[Analytics] Screen view logged: ${screenName}`);
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }

    /**
     * Log SELECT_CONTENT event (when user selects content/item)
     * @param itemId - ID of the selected item
     * @param itemName - Name of the selected item
     * @param contentType - Type of content (e.g., 'feature', 'button', 'card')
     */
    async logSelectContent(itemId: string, itemName: string, contentType: string): Promise<void> {
        try {
            await logEvent(this.analytics, 'select_content', {
                content_type: contentType,
                item_id: itemId,
            });
            console.log(`[Analytics] Select content: ${itemName} (${contentType})`);
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }


    /**
     * Set user ID for analytics
     * @param userId - Unique user identifier
     */
    async setUserId(userId: string | null): Promise<void> {
        try {
            await setUserId(this.analytics, userId);
            console.log('[Analytics] User ID set:', userId);
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }

    /**
     * Set user property
     * @param name - Property name
     * @param value - Property value
     */
    async setUserProperty(name: string, value: string | null): Promise<void> {
        try {
            await setUserProperty(this.analytics, name, value);
            console.log(`[Analytics] User property set: ${name} = ${value}`);
        } catch (error: any) {
            handleError(error, { silent: true });
        }
    }

    /**
     * Log button press event
     * @param buttonName - Name of the button
     * @param screenName - Screen where button was pressed
     */
    async logButtonPress(buttonName: string, screenName: string): Promise<void> {
        await this.logEvent('button_press', {
            button_name: buttonName,
            screen_name: screenName,
        });
    }

    /**
     * Log feature usage
     * @param featureName - Name of the feature
     * @param context - Additional context
     */
    async logFeatureUsage(featureName: string, context?: string): Promise<void> {
        await this.logEvent('feature_usage', {
            feature_name: featureName,
            context: context,
        });
    }

    /**
     * Log search query
     * @param searchTerm - Search term entered by user
     */
    async logSearch(searchTerm: string): Promise<void> {
        await logEvent(this.analytics, 'search', {
            search_term: searchTerm,
        });
    }

    /**
     * Log app open event
     */
    async logAppOpen(): Promise<void> {
        await logEvent(this.analytics, 'app_open');
    }

    /**
     * Log tutorial begin (first-time user onboarding)
     */
    async logTutorialBegin(): Promise<void> {
        await logEvent(this.analytics, 'tutorial_begin');
    }

    /**
     * Log tutorial complete
     */
    async logTutorialComplete(): Promise<void> {
        await logEvent(this.analytics, 'tutorial_complete');
    }
}

// Export singleton instance
export default new AnalyticsService();
