/**
 * errorHandler.examples.tsx
 *
 * Copy-paste usage examples for the modal-based error system.
 * This file is for REFERENCE ONLY — do not import it into the app.
 *
 * ─── Quick API reference ───────────────────────────────────────────────────
 *
 *  handleError(error)
 *    → auto-detects error type, logs to console, shows friendly modal
 *
 *  handleError(error, { onRetry: myFn })
 *    → same, but modal also shows a "Try Again" button
 *
 *  handleError(error, { title: 'Custom Title', message: 'Custom msg.' })
 *    → override the auto-detected copy
 *
 *  showErrorModal('Title', 'Message', optionalRetryFn)
 *  showSuccessModal('Title', 'Message')
 *  showInfoModal('Title', 'Message')
 *  showWarningModal('Title', 'Message')
 *
 * ─── All modal types ─────────────────────────────────────────────────────
 *
 *  'error'   → red    | ✕  | for failures & exceptions
 *  'success' → green  | ✓  | for completed actions
 *  'info'    → blue   | i  | for neutral information
 *  'warning' → amber  | !  | for cautionary messages
 */

import React, { useState } from 'react';
import { Button, View, Text } from 'react-native';
import {
    handleError,
    showErrorModal,
    showSuccessModal,
    showInfoModal,
    showWarningModal,
} from '../utils/errorHandler';

// ─────────────────────────────────────────────────────────────────────────────
// Example 1 — Basic catch block
// ─────────────────────────────────────────────────────────────────────────────

async function basicExample() {
    try {
        const res = await fetch('https://api.example.com/data');
        if (!res.ok) throw new Error(`${res.status}`);
        return await res.json();
    } catch (error) {
        // handleError auto-classifies:
        //   network error  → "Connection Problem"
        //   401 / auth     → "Sign-In Problem"
        //   500 / server   → "Server Problem"
        //   anything else  → "Oops, Something Went Wrong"
        handleError(error);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 2 — With a "Try Again" retry button in the modal
// ─────────────────────────────────────────────────────────────────────────────

async function fetchWithRetry(retryFn: () => void) {
    try {
        const res = await fetch('https://api.example.com/data');
        if (!res.ok) throw new Error('network error');
        return await res.json();
    } catch (error) {
        handleError(error, { onRetry: retryFn });
        //                   ↑ shows "Try Again" button that calls retryFn
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 3 — Override title + message
// ─────────────────────────────────────────────────────────────────────────────

async function signInExample() {
    try {
        // ... auth logic
    } catch (error) {
        handleError(error, {
            title: 'Sign-In Failed',
            message: 'We could not sign you in. Please try again.',
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 4 — Manual modals (no error object)
// ─────────────────────────────────────────────────────────────────────────────

async function saveProfile() {
    try {
        // ... save logic
        showSuccessModal('Profile Saved', 'Your profile has been updated successfully.');
    } catch (error) {
        handleError(error);
    }
}

function featureNotReady() {
    showInfoModal('Coming Soon', 'This feature is not available yet. Stay tuned!');
}

function confirmDelete() {
    showWarningModal(
        'Heads Up',
        'This will permanently delete your data. This cannot be undone.',
    );
}

function noConnectionGuard() {
    const isOnline = false; // check your connectivity utility
    if (!isOnline) {
        showErrorModal(
            'No Internet',
            'Please connect to the internet before continuing.',
        );
        return false;
    }
    return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 5 — Functional component with self-referential retry
// ─────────────────────────────────────────────────────────────────────────────

const DataScreen: React.FC = () => {
    const [data, setData] = useState<any>(null);

    const loadData = async () => {
        try {
            const res = await fetch('https://api.example.com/items');
            if (!res.ok) throw new Error(`${res.status}`);
            setData(await res.json());
        } catch (error) {
            handleError(error, {
                onRetry: loadData, // "Try Again" button reruns this function
            });
        }
    };

    return (
        <View>
            <Text>{data ? 'Loaded!' : 'No data'}</Text>
            <Button title="Load" onPress={loadData} />
        </View>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Example 6 — Class component (works identically — no React context needed)
// ─────────────────────────────────────────────────────────────────────────────

class SettingsScreen extends React.Component {
    saveSettings = async () => {
        try {
            // ... save logic
            showSuccessModal('Saved', 'Your settings have been applied.');
        } catch (error) {
            // handleError uses a module-level event emitter, not React context,
            // so it works perfectly inside class component methods.
            handleError(error, { onRetry: this.saveSettings });
        }
    };

    render() {
        return <Button title="Save" onPress={this.saveSettings} />;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 7 — API service layer (outside React entirely)
// ─────────────────────────────────────────────────────────────────────────────

class ApiService {
    async get(url: string) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Server error ${res.status}`);
            return await res.json();
        } catch (error) {
            // You can call handleError from any plain TypeScript class —
            // no component or hook context required.
            handleError(error);
            throw error; // re-throw so callers can decide whether to proceed
        }
    }
}

export { DataScreen, SettingsScreen, ApiService };
