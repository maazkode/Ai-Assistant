import { useState, useCallback } from 'react';
import { handleError, showErrorModal } from '../utils/errorHandler';

export interface UsePromptOptions {
    /** Optional callback when the request succeeds */
    onSuccess?: () => void;
    /** Optional callback when the request fails */
    onError?: (error: unknown) => void;
    /** Custom timeout in milliseconds (default: 30000) */
    timeoutMs?: number;
}

/**
 * A reusable global hook for handling prompts sent to any AI feature.
 * Automatically manages loading states, empty prompt validation,
 * network/API failures, timeouts, and user-friendly error messages.
 */
export function usePromptHandler() {
    const [isLoading, setIsLoading] = useState(false);
    const [errorState, setErrorState] = useState<string | null>(null);

    const submitPrompt = useCallback(async <T>(
        prompt: string | undefined | null,
        apiAction: () => Promise<T>,
        options?: UsePromptOptions
    ): Promise<T | undefined> => {
        // 1. Detection of empty prompts
        if (!prompt || prompt.trim() === '') {
            const emptyMsg = 'Please enter a prompt.';
            showErrorModal('Empty Prompt', emptyMsg);
            setErrorState(emptyMsg);
            return undefined;
        }

        setIsLoading(true);
        setErrorState(null);

        try {
            const TIMEOUT_MS = options?.timeoutMs || 30000;

            // Timeout logic wrapper
            const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error('TIMEOUT_ERROR')), TIMEOUT_MS);
            });

            // Race between the actual API call and the timeout
            const response = await Promise.race([apiAction(), timeoutPromise]);

            options?.onSuccess?.();
            return response;

        } catch (error: any) {
            let customErrorMessage = 'Something went wrong. Please try again.';
            const rawErrorMessage = error?.message?.toLowerCase() || '';

            // 2. Classify errors
            if (
                rawErrorMessage.includes('network') ||
                rawErrorMessage.includes('internet') ||
                rawErrorMessage.includes('fetch') ||
                rawErrorMessage.includes('econnrefused') ||
                rawErrorMessage.includes('offline')
            ) {
                customErrorMessage = 'Network error. Check your internet connection.';
            } else if (
                rawErrorMessage.includes('timeout_error') ||
                rawErrorMessage.includes('timeout') ||
                rawErrorMessage.includes('timed out')
            ) {
                customErrorMessage = 'Request timed out. Please try again.';
            } else {
                // API/Server error / Unknown error
                customErrorMessage = 'Something went wrong. Please try again.';
            }

            setErrorState(customErrorMessage);

            // 3. Show clear UI feedback using the global error modal handler
            handleError(error, {
                title: 'Prompt Error',
                message: customErrorMessage,
                onRetry: () => submitPrompt(prompt, apiAction, options) // Provide retry mechanism
            });

            options?.onError?.(error);
            return undefined;
        } finally {
            // 4. Add loading state logic
            setIsLoading(false);
        }
    }, []);

    const clearError = useCallback(() => {
        setErrorState(null);
    }, []);

    return {
        submitPrompt,
        isLoading,
        errorState,
        clearError,
    };
}
