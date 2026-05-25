/**
 * errorHandler.ts
 *
 * Centralized error handling utility.
 * - Classifies any error into a user-friendly title + message.
 * - Logs the full technical detail to the console (visible in Metro / Flipper).
 * - Fires the global modal via a tiny custom event emitter (no Node.js 'events'
 *   module — fully compatible with React Native / Metro bundler).
 *
 * Usage:
 *   import { handleError, showErrorModal, showSuccessModal } from '../utils/errorHandler';
 *
 *   // In a catch block:
 *   handleError(error);
 */

import crashlyticsService from '../services/crashlytics.service';

// --- Types -------------------------------------------------------------------

export type ErrorModalPayload = {
    title: string;
    message: string;
    type: 'error' | 'success' | 'info' | 'warning';
    /** Optional callback for a "Try Again" or "Confirm" button shown in the modal. */
    onRetry?: () => void;
    /** Optional label for the primary OK button. Defaults to "Got it". */
    okLabel?: string;
    /** Optional label for the secondary action button. Defaults to "Try Again". */
    retryLabel?: string;
};

export type HandleErrorOptions = {
    /** If provided, the modal will display a "Try Again" button. */
    onRetry?: () => void;
    /** Override the auto-detected title. */
    title?: string;
    /** Override the auto-detected message. */
    message?: string;
    /** If true, error is logged and reported but NO modal is shown to the user. */
    silent?: boolean;
    /** Label for the primary button. */
    okLabel?: string;
    /** Label for the secondary (retry) button. */
    retryLabel?: string;
};

// --- Tiny custom event emitter (React Native safe, no polyfills needed) ------

type Listener = (payload: ErrorModalPayload) => void;

class SimpleEmitter {
    private listeners: Listener[] = [];

    addListener(fn: Listener): void {
        this.listeners.push(fn);
    }

    removeListener(fn: Listener): void {
        this.listeners = this.listeners.filter(l => l !== fn);
    }

    emit(payload: ErrorModalPayload): void {
        this.listeners.forEach(fn => {
            try {
                fn(payload);
            } catch (e) {
                console.warn('[SimpleEmitter] Listener threw:', e);
            }
        });
    }
}

/**
 * Module-level emitter. The ErrorModalProvider subscribes to this so it can
 * update its own state without needing React context or prop drilling.
 * Works from functional components, class components, and plain async functions.
 */
export const errorModalEmitter = new SimpleEmitter();

// --- Error classification -----------------------------------------------------

type ClassifiedError = { title: string; message: string };

function classifyError(error: unknown): ClassifiedError {
    const fallbackError = {
        title: 'Oops, Something Went Wrong',
        message: 'Something went wrong. Please try again.',
    };

    if (error === null || error === undefined) {
        return fallbackError;
    }

    let msg = '';
    if (typeof error === 'string') {
        msg = error.toLowerCase();
    } else if (error instanceof Error) {
        msg = error.message.toLowerCase();
    } else if (typeof error === 'object' && error !== null && 'message' in error) {
        msg = String((error as any).message).toLowerCase();
    }

    if (!msg) return fallbackError;

    // Credits / Billing errors
    if (
        msg.includes('credits') ||
        msg.includes('payment') ||
        msg.includes('upgrade') ||
        msg.includes('premium') ||
        msg.includes('insufficient credits')
    ) {
        return {
            title: 'Out of Credits',
            message: 'You have no credits left. Upgrade to Premium.',
        };
    }

    // Network / fetch errors
    if (
        msg.includes('network') ||
        msg.includes('connection') ||
        msg.includes('offline') ||
        msg.includes('no-internet') ||
        msg.includes('failed to fetch') ||
        msg.includes('econnrefused') ||
        msg.includes('enotfound')
    ) {
        return {
            title: 'No Internet Connection',
            message: "We couldn't reach our servers. Please check your network settings and try again.",
        };
    }

    // Timeout errors
    if (
        msg.includes('timeout') ||
        msg.includes('timed out') ||
        msg.includes('abort')
    ) {
        return {
            title: 'Request Timeout',
            message: 'Request timed out. Please try again.',
        };
    }

    // Authentication errors
    if (
        msg.includes('auth') ||
        msg.includes('sign-in') ||
        msg.includes('sign in') ||
        msg.includes('credential') ||
        msg.includes('token')
    ) {
        return {
            title: 'Sign-In Problem',
            message: 'We had trouble signing you in. Please try again or use a different sign-in method.',
        };
    }

    // Validation errors
    if (
        msg.includes('required') ||
        msg.includes('invalid') ||
        msg.includes('must be') ||
        msg.includes('cannot be empty') ||
        msg.includes('validation')
    ) {
        return {
            title: 'Check Your Input',
            message: 'Please enter valid data.',
        };
    }

    // Firebase permission / Rate Limiting
    if (
        msg.includes('quota') ||
        msg.includes('rate limit') ||
        msg.includes('too many requests') ||
        msg.includes('429')
    ) {
        return {
            title: 'Too Many Requests',
            message: "You've made a lot of requests in a short time. Please wait a moment and try again.",
        };
    }

    // Server / API errors
    if (
        msg.includes('server error') ||
        msg.includes('internal') ||
        msg.includes('500') ||
        msg.includes('502') ||
        msg.includes('503')
    ) {
        return {
            title: 'Server Problem',
            message: 'Something went wrong. Please try again.',
        };
    }

    // Fallback logic
    return fallbackError;
}

// --- Public API ---------------------------------------------------------------

/**
 * Main entry point.
 * Logs the raw error for developers, classifies it for users, and shows the modal.
 */
export function handleError(error: unknown, options: HandleErrorOptions = {}): void {
    // Always log the full technical error so developers can see it
    console.log('[ErrorHandler] Technical Details:', error);

    // Record non-fatal error to Crashlytics for background monitoring
    if (error instanceof Error) {
        crashlyticsService.recordError(error, options.message || 'Handled application error');
    } else {
        const errorString = typeof error === 'string' ? error : JSON.stringify(error);
        crashlyticsService.recordError(new Error(errorString), options.message || 'Handled non-Error application failure');
    }

    const classified = classifyError(error);

    // If silent, we stop here. We've already logged/reported the error.
    if (options.silent) return;

    const payload: ErrorModalPayload = {
        title: options.title ?? classified.title,
        message: options.message ?? classified.message,
        type: 'error',
        onRetry: options.onRetry,
        okLabel: options.okLabel,
        retryLabel: options.retryLabel,
    };

    errorModalEmitter.emit(payload);
}

/**
 * Show a custom error modal without an Error object.
 */
export function showErrorModal(
    title: string,
    message: string,
    onRetry?: () => void,
): void {
    errorModalEmitter.emit({ title, message, type: 'error', onRetry });
}

/**
 * Show a success modal.
 */
export function showSuccessModal(title: string, message: string): void {
    errorModalEmitter.emit({ title, message, type: 'success' });
}

/**
 * Show an info modal.
 */
export function showInfoModal(title: string, message: string): void {
    errorModalEmitter.emit({ title, message, type: 'info' });
}

/**
 * Show a warning modal.
 */
export function showWarningModal(
    title: string,
    message: string,
    onRetry?: () => void,
    retryLabel?: string,
    okLabel?: string
): void {
    errorModalEmitter.emit({
        title,
        message,
        type: 'warning',
        onRetry,
        retryLabel,
        okLabel
    });
}

/**
 * Show a confirmation modal (uses warning type).
 */
export function showConfirmModal(
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel: string = 'Confirm',
    cancelLabel: string = 'Cancel'
): void {
    errorModalEmitter.emit({
        title,
        message,
        type: 'warning',
        onRetry: onConfirm,
        retryLabel: confirmLabel,
        okLabel: cancelLabel
    });
}

// --- Legacy shim (backward-compat) --------------------------------------------
// The old snackbar code called showSnackbar(message). We keep this stub so
// TypeScript does not complain during migration, but it now routes through the
// modal. Remove once all call sites are updated.

/** @deprecated Use handleError() or showErrorModal() instead. */
export function showSnackbar(message: string): void {
    console.warn(
        '[errorHandler] showSnackbar() is deprecated. Use handleError() or showErrorModal().',
    );
    showInfoModal('Notice', message);
}
