import { removeEmojis } from '../utils/textUtils';
import { useState, useCallback, useEffect } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import { showErrorModal, handleError } from '../utils/errorHandler';
import {
    addEventListener,
    startListening as kitStartListening,
    stopListening as kitStopListening,
    speechRecogntionEvents,
} from 'react-native-speech-recognition-kit';

export const useVoiceToText = () => {
    const [text, setText] = useState('');
    const [isListening, setIsListening] = useState(false);

    const requestPermission = async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
    };

    const startListening = useCallback(async () => {
        const allowed = await requestPermission();
        if (!allowed) {
            showErrorModal('Permission Required', 'Microphone permission is required for voice-to-text.');
            return;
        }

        try {
            // Safety: Always try to stop any previous session before starting a new one
            // This can prevent state-lock issues on some Android devices
            await kitStopListening().catch(() => { });

            // Give the native service a moment to cycle
            await new Promise(resolve => setTimeout(() => resolve(undefined), 100));

            await kitStartListening();
        } catch (error) {
            console.log('[VoiceToText] startListening error:', error);
            setIsListening(false);
        }
    }, []);

    const stopListening = useCallback(async () => {
        try {
            await kitStopListening();
        } catch (error) {
            console.log('[VoiceToText] stopListening error:', error);
        } finally {
            setIsListening(false);
        }
    }, []);

    useEffect(() => {
        const resultsListener = addEventListener(
            speechRecogntionEvents.RESULTS,
            e => {
                if (e.value) {
                    setText(removeEmojis(e.value));
                }
            }
        );

        const partialListener = addEventListener(
            speechRecogntionEvents.PARTIAL_RESULTS,
            e => {
                if (e.value !== undefined) {
                    setText(removeEmojis(e.value));
                }
            }
        );

        const startListener = addEventListener(
            speechRecogntionEvents.START,
            () => {
                console.log('[VoiceToText] Session Started');
                setIsListening(true);
            }
        );

        const endListener = addEventListener(
            speechRecogntionEvents.END,
            () => {
                console.log('[VoiceToText] Session Ended');
                setIsListening(false);
            }
        );

        const errorListener = addEventListener(
            speechRecogntionEvents.ERROR,
            (e: any) => {
                // Error code 7 is "No speech match found" (ERROR_NO_MATCH)
                // This is often just a timeout or no audio input.
                // We handle it silently to avoid flooding logs with non-fatal errors.
                if (e?.code === 7 || e?.message?.includes('no speech match')) {
                    console.log('[VoiceToText] No match found (timeout).');
                } else {
                    handleError(e, { silent: true });
                }
                setIsListening(false);
            }
        );

        return () => {
            resultsListener.remove();
            partialListener.remove();
            startListener.remove();
            endListener.remove();
            errorListener.remove();
        };
    }, []);

    const toggleListening = useCallback(async () => {
        if (isListening) {
            await stopListening();
        } else {
            await startListening();
        }
    }, [isListening, startListening, stopListening]);

    return {
        text,
        setText,
        isListening,
        toggleListening,
        startListening,
        stopListening,
    };
};
