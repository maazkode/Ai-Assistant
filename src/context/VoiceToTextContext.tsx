import React, { createContext, useContext, ReactNode, useEffect, useRef, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useVoiceToText } from '../hooks/useVoiceToText';
import { useSettings } from './SettingsContext';

interface VoiceToTextContextProps {
    text: string;
    isListening: boolean;
    toggleListening: (isFocused: boolean, screenName: string) => Promise<void>;
    resetText: () => void;
    activeRoute: string;
}

const VoiceToTextContext = createContext<VoiceToTextContextProps | undefined>(undefined);

interface VoiceToTextProviderProps {
    children: ReactNode;
    activeRoute: string;
}

export const VoiceToTextProvider: React.FC<VoiceToTextProviderProps> = ({ children, activeRoute }) => {
    // 1. Hooks always at the top
    const {
        text,
        setText,
        isListening,
        toggleListening: hookToggleListening,
        stopListening,
    } = useVoiceToText();
    const { settings } = useSettings();

    const activeRouteRef = useRef(activeRoute);

    // 2. Wrap all imperative logic in useEffect or useCallback
    useEffect(() => {
        if (activeRouteRef.current !== activeRoute) {
            if (isListening) {
                console.log(`[VoiceToText] Auto-stopping: Screen changed from "${activeRouteRef.current}" to "${activeRoute}"`);
                stopListening();
            }
            activeRouteRef.current = activeRoute;
        }
    }, [activeRoute, isListening, stopListening]);

    const toggleListening = useCallback(async (isFocused: boolean, screenName: string) => {
        if (!settings.isVoiceEnabled) {
            Alert.alert('Voice Disabled', 'Please enable Voice Responses in settings to use this feature.');
            return;
        }
        if (!isFocused) {
            console.log(`[VoiceToText] Toggle blocked: Screen "${screenName}" is not focused.`);
            return;
        }

        if (screenName !== activeRoute) {
            console.log(`[VoiceToText] Toggle blocked: Screen "${screenName}" is not active (Active: "${activeRoute}")`);
            return;
        }

        console.log(`[VoiceToText] Toggling on screen: ${screenName}`);
        await hookToggleListening();
    }, [activeRoute, hookToggleListening]);

    const resetText = useCallback(() => {
        setText('');
    }, [setText]);

    // 3. Memoize the value object to prevent bridge flooding and re-render cycles
    const value = useMemo(() => ({
        text,
        isListening,
        toggleListening,
        resetText,
        activeRoute,
    }), [text, isListening, toggleListening, resetText, activeRoute]);

    return (
        <VoiceToTextContext.Provider value={value}>
            {children}
        </VoiceToTextContext.Provider>
    );
};

export const useGlobalVoiceToText = () => {
    const context = useContext(VoiceToTextContext);
    if (!context) {
        throw new Error('useGlobalVoiceToText must be used within a VoiceToTextProvider');
    }
    return context;
};
