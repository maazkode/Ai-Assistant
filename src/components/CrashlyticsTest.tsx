/**
 * Crashlytics Test Component
 * 
 * This component provides buttons to test Firebase Crashlytics integration.
 * Use this to verify that crashes and errors are being properly logged to Firebase.
 * 
 * USAGE:
 * 1. Import this component into any screen:
 *    import CrashlyticsTest from './path/to/CrashlyticsTest';
 * 
 * 2. Add it to your screen JSX (typically in a development/debug section):
 *    <CrashlyticsTest />
 * 
 * 3. Test the following scenarios:
 *    - Test Non-Fatal Error: Logs a caught error (safe, won't crash)
 *    - Test Fatal Crash: Forces an actual app crash (test in development only!)
 * 
 * 4. Check Firebase Console:
 *    - Go to Firebase Console → Crashlytics
 *    - Wait 1-2 minutes for logs to appear
 *    - Verify that test errors/crashes are recorded
 */

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import crashlyticsService from '../services/crashlytics.service';
import { showErrorModal, showSuccessModal, showConfirmModal, showInfoModal } from '../utils/errorHandler';

const CrashlyticsTest: React.FC = () => {
    const handleTestNonFatalError = () => {
        showConfirmModal(
            'Test Non-Fatal Error',
            'This will log a non-fatal error to Crashlytics. The app will NOT crash.',
            () => {
                crashlyticsService.testCrashlytics();
                showSuccessModal(
                    'Success',
                    'Non-fatal error has been logged to Crashlytics. Check your Firebase Console in 1-2 minutes.'
                );
            },
            'Test',
            'Cancel'
        );
    };

    const handleTestFatalCrash = () => {
        showConfirmModal(
            'Test Fatal Crash',
            '⚠️ WARNING: This will CRASH the app immediately!\n\nOnly use this in development to test crash reporting.\n\nAfter the crash, restart the app and check Firebase Console in 1-2 minutes.',
            () => {
                // Add a 1-second delay to let the modal close
                setTimeout(() => {
                    crashlyticsService.crash();
                }, 1000);
            },
            'Crash App',
            'Cancel'
        );
    };

    const handleLogCustomMessage = () => {
        const message = `Test log message at ${new Date().toISOString()}`;
        crashlyticsService.log(message);
        showInfoModal('Logged', `Message logged to Crashlytics:\n"${message}"`);
    };

    const handleSetTestAttributes = () => {
        crashlyticsService.setAttribute('test_screen', 'CrashlyticsTest');
        crashlyticsService.setAttribute('test_timestamp', new Date().toISOString());
        crashlyticsService.setUserId('test_user_' + Math.random().toString(36).substring(7));
        showSuccessModal('Success', 'Test attributes and user ID have been set in Crashlytics.');
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>🔥 Crashlytics Testing</Text>
                <Text style={styles.subtitle}>
                    Use these buttons to test Firebase Crashlytics integration
                </Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Safe Tests (Won't Crash)</Text>

                    <TouchableOpacity
                        style={[styles.button, styles.buttonSafe]}
                        onPress={handleTestNonFatalError}
                    >
                        <Text style={styles.buttonText}>📊 Test Non-Fatal Error</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.buttonSafe]}
                        onPress={handleLogCustomMessage}
                    >
                        <Text style={styles.buttonText}>📝 Log Custom Message</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.buttonSafe]}
                        onPress={handleSetTestAttributes}
                    >
                        <Text style={styles.buttonText}>🏷️ Set Test Attributes</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Crash Test (⚠️ Use Carefully)</Text>

                    <TouchableOpacity
                        style={[styles.button, styles.buttonDanger]}
                        onPress={handleTestFatalCrash}
                    >
                        <Text style={styles.buttonTextDanger}>💥 Test Fatal Crash</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>ℹ️ How to Verify:</Text>
                    <Text style={styles.infoText}>
                        1. Run one of the tests above{'\n'}
                        2. Wait 1-2 minutes{'\n'}
                        3. Open Firebase Console{'\n'}
                        4. Go to Crashlytics section{'\n'}
                        5. Verify that the test event appears
                    </Text>
                </View>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>📍 Console Path:</Text>
                    <Text style={styles.infoText}>
                        Firebase Console → Your Project → Crashlytics → Dashboard
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 24,
        textAlign: 'center',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#444',
        marginBottom: 12,
    },
    button: {
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
        alignItems: 'center',
    },
    buttonSafe: {
        backgroundColor: '#4CAF50',
    },
    buttonDanger: {
        backgroundColor: '#f44336',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonTextDanger: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    infoBox: {
        backgroundColor: '#E3F2FD',
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#2196F3',
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1976D2',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 13,
        color: '#424242',
        lineHeight: 20,
    },
});

export default CrashlyticsTest;
