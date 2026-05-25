/**
 * Tracked Button Components
 * 
 * These components automatically log button presses to Firebase Crashlytics
 * and Google Analytics.
 * Use these instead of regular TouchableOpacity/Pressable to track user interactions.
 */

import React from 'react';
import {
    TouchableOpacity,
    TouchableOpacityProps,
    Pressable,
    PressableProps,
    Text,
    GestureResponderEvent,
} from 'react-native';
import crashlyticsService from '../services/crashlytics.service';
import analyticsService from '../services/analytics.service';

// ============================================
// TrackedTouchableOpacity
// ============================================

interface TrackedTouchableOpacityProps extends TouchableOpacityProps {
    /**
     * Name of the button for tracking purposes
     * Example: 'submit_button', 'login_button', 'home_card_ai_chat'
     */
    trackingName: string;

    /**
     * Optional: Additional context to log
     * Example: 'on_home_screen', 'in_settings'
     */
    trackingContext?: string;
}

/**
 * TouchableOpacity that automatically logs presses to Crashlytics and Analytics
 * 
 * @example
 * <TrackedTouchableOpacity
 *   trackingName="submit_form_button"
 *   trackingContext="registration_screen"
 *   onPress={handleSubmit}
 *   style={styles.button}
 * >
 *   <Text>Submit</Text>
 * </TrackedTouchableOpacity>
 */
export const TrackedTouchableOpacity: React.FC<TrackedTouchableOpacityProps> = ({
    trackingName,
    trackingContext,
    onPress,
    children,
    ...props
}) => {
    const handlePress = (event: GestureResponderEvent) => {
        // Log to Crashlytics
        const logMessage = trackingContext
            ? `Button pressed: ${trackingName} (${trackingContext})`
            : `Button pressed: ${trackingName}`;

        crashlyticsService.log(logMessage);
        crashlyticsService.setAttribute('last_button_pressed', trackingName);

        // Log to Analytics
        analyticsService.logButtonPress(trackingName, trackingContext || 'unknown_screen');

        // Call original onPress handler
        if (onPress) {
            onPress(event);
        }
    };

    return (
        <TouchableOpacity onPress={handlePress} {...props}>
            {children}
        </TouchableOpacity>
    );
};

// ============================================
// TrackedPressable
// ============================================

interface TrackedPressableProps extends PressableProps {
    /**
     * Name of the button for tracking purposes
     */
    trackingName: string;

    /**
     * Optional: Additional context to log
     */
    trackingContext?: string;
}

/**
 * Pressable that automatically logs presses to Crashlytics and Analytics
 * 
 * @example
 * <TrackedPressable
 *   trackingName="settings_button"
 *   onPress={navigateToSettings}
 *   style={styles.settingsButton}
 * >
 *   <Text>Settings</Text>
 * </TrackedPressable>
 */
export const TrackedPressable: React.FC<TrackedPressableProps> = ({
    trackingName,
    trackingContext,
    onPress,
    children,
    ...props
}) => {
    const handlePress = (event: GestureResponderEvent) => {
        // Log to Crashlytics
        const logMessage = trackingContext
            ? `Button pressed: ${trackingName} (${trackingContext})`
            : `Button pressed: ${trackingName}`;

        crashlyticsService.log(logMessage);
        crashlyticsService.setAttribute('last_button_pressed', trackingName);

        // Log to Analytics
        analyticsService.logButtonPress(trackingName, trackingContext || 'unknown_screen');

        // Call original onPress handler
        if (onPress) {
            onPress(event);
        }
    };

    return (
        <Pressable onPress={handlePress} {...props}>
            {children}
        </Pressable>
    );
};

// ============================================
// Helper Function for Existing Buttons
// ============================================

/**
 * Wrapper function to add logging to any onPress handler
 * Use this when you can't replace the button component
 * 
 * @example
 * <TouchableOpacity
 *   onPress={trackButtonPress('delete_account_button', handleDelete, 'settings_screen')}
 * >
 *   <Text>Delete Account</Text>
 * </TouchableOpacity>
 */
export const trackButtonPress = (
    buttonName: string,
    originalHandler: ((event: GestureResponderEvent) => void) | undefined,
    context?: string
) => {
    return (event: GestureResponderEvent) => {
        // Log to Crashlytics
        const logMessage = context
            ? `Button pressed: ${buttonName} (${context})`
            : `Button pressed: ${buttonName}`;

        crashlyticsService.log(logMessage);
        crashlyticsService.setAttribute('last_button_pressed', buttonName);

        // Log to Analytics
        analyticsService.logButtonPress(buttonName, context || 'unknown_screen');

        // Call original handler
        if (originalHandler) {
            originalHandler(event);
        }
    };
};

// ============================================
// Quick Log Function
// ============================================

/**
 * Quick function to log button press without wrapping the component
 * Call this at the start of your button handler
 * 
 * @example
 * const handleLogin = () => {
 *   logButtonPress('login_button', 'login_screen');
 *   // rest of your login logic
 * };
 */
export const logButtonPress = (buttonName: string, context?: string) => {
    const logMessage = context
        ? `Button pressed: ${buttonName} (${context})`
        : `Button pressed: ${buttonName}`;

    crashlyticsService.log(logMessage);
    crashlyticsService.setAttribute('last_button_pressed', buttonName);

    // Log to Analytics
    analyticsService.logButtonPress(buttonName, context || 'unknown_screen');
};
