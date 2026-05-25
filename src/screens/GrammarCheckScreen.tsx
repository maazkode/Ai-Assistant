import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    StatusBar,
    Keyboard,
    Alert,
    Clipboard,
    View,
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import { spacing } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import { useAds } from '../context/AdContext';
import {
    InputBar,
    GrammarCheckHeader,
    GrammarCheckEmptyState,
    GrammarCheckMessage,
    MessageBubble,
    ChatLimitModal,
    ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import { WritingMode } from '../components/grammar_check/GrammarCheckEmptyState';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';

import type { Message } from '../types/chat';

type GrammarCheckScreenProps = NativeStackScreenProps<RootStackParamList, 'GrammarCheck'>;


const GrammarCheckScreen: React.FC<GrammarCheckScreenProps> = ({ navigation, route }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const existingConversationId = (route.params as any)?.conversationId;
    const { initialPrompt } = route.params || {};
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState(initialPrompt || '');
    const [isLoading, setIsLoading] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
    const [selectedMode, setSelectedMode] = useState<WritingMode>('general');
    const isFocused = useIsFocused();
    const scrollViewRef = useRef<ScrollView>(null);
    const {
        isLimitReached,
        showLimitAlert,
        isLimitModalVisible,
        setLimitModalVisible,
        handleNewChat,
        useCredit,
        incrementInputCount,
        inputCount,
        isPaidUser,
        MAX_USER_PROMPTS,
        hasReachedDailyAdLimit,
        userCredits,
        adsWatchedToday,
        maxAdsPerDay,
    } = useChatLimit();

    const { setShowRewarded } = useAds();
    const {
        text: voiceText,
        isListening,
        toggleListening,
        resetText
    } = useGlobalVoiceToText();

    // Sync voice text to input
    useEffect(() => {
        if (isListening && voiceText) {
            setInputText(voiceText);
        }
    }, [voiceText, isListening]);

    // Stop listening when leaving the screen
    useFocusEffect(
        React.useCallback(() => {
            return () => { };
        }, [])
    );

    // Initialize storage and load existing conversation if provided
    useEffect(() => {
        const initialize = async () => {
            try {
                await chatStorageService.init();

                if (existingConversationId) {
                    await loadConversation(existingConversationId);
                } else if (initialPrompt) {
                    setInputText(initialPrompt);
                }
            } catch (error) {
                handleError(error);
            }
        };

        initialize();
    }, []);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages]);

    const loadConversation = async (convId: string) => {
        try {
            const storedMessages = await chatStorageService.getMessages(convId);
            const messagesWithDate: Message[] = storedMessages.map(msg => ({
                ...msg,
                timestamp: new Date(msg.timestamp),
            }));
            setMessages(messagesWithDate);
            setConversationId(convId);
        } catch (error) {
            handleError(error);
        }
    };

    const handleSend = async () => {
        if (!inputText.trim() || isLoading) return;

        if (isLimitReached(messages)) {
            showLimitAlert();
            setInputText('');
            return;
        }

        const messageText = inputText.trim();

        try {
            // Create conversation if it doesn't exist
            let currentConversationId = conversationId;
            if (!currentConversationId) {
                const title = 'Grammar Check: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
                currentConversationId = await chatStorageService.createConversation('grammar', title, messageText);
                setConversationId(currentConversationId);
            }

            // Dismiss keyboard
            Keyboard.dismiss();

            const timestamp = Date.now();
            const userMessage: Message = {
                id: timestamp.toString(),
                text: messageText,
                isUser: true,
                timestamp: new Date(timestamp),
            };

            setMessages((prev: Message[]) => [...prev, userMessage]);
            setInputText('');

            // Deduct 1 credit before proceeding
            const creditDeducted = await useCredit();
            if (!creditDeducted) {
                showLimitAlert();
                return;
            }

            // Increment ad input counter
            // Increment ad input counter - ONLY FOR FREE USERS
            if (!isPaidUser) {
                incrementInputCount();
            }


            // Save user message to storage
            await chatStorageService.saveMessage(currentConversationId, messageText, true, undefined, { selectedMode });

            setIsLoading(true);

            const aiMessageId = (Date.now() + 1).toString();

            // Call grammar check API
            const response = await firebaseService.checkGrammarStream(
                messageText,
                selectedMode,
                (currentText) => {
                    setMessages((prev: Message[]) => {
                        const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);

                        if (aiMessageIndex !== -1) {
                            const updated = [...prev];
                            updated[aiMessageIndex] = {
                                ...updated[aiMessageIndex],
                                text: currentText,
                            };
                            return updated;
                        } else {
                            return [...prev, {
                                id: aiMessageId,
                                text: currentText,
                                isUser: false,
                                timestamp: new Date(),
                            }];
                        }
                    });
                }
            );

            // Final update to ensure corrections are included
            setMessages((prev: Message[]) => {
                const aiMessageIndex = prev.findIndex(msg => msg.id === aiMessageId);
                if (aiMessageIndex !== -1) {
                    const updated = [...prev];
                    updated[aiMessageIndex] = {
                        ...updated[aiMessageIndex],
                        text: response.correctedText,
                        corrections: response.corrections,
                    };
                    return updated;
                }
                return prev;
            });

            // Save AI message to storage
            await chatStorageService.saveMessage(
                currentConversationId, 
                response.correctedText, 
                false, 
                undefined, 
                { corrections: response.corrections }
            );
        } catch (error) {
            handleError(error, { onRetry: () => handleSend() });
        } finally {
            setIsLoading(false);
        }
    };

    const handleVoicePress = async () => {
        if (!isListening) {
            resetText();
            setInputText('');
        }
        await toggleListening(isFocused, route.name);
    };

    return (
        <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor={themeColors.background.primary}
            />

            <GrammarCheckHeader onBack={() => navigation.goBack()} />

            <KeyboardAvoidingView
                style={styles.keyboardAvoid}
                // behavior={getKeyboardBehavior()}
                keyboardVerticalOffset={getKeyboardOffset()}
            >
                {/* Messages Area */}
                <ScrollView
                    ref={scrollViewRef}
                    style={styles.messagesContainer}
                    contentContainerStyle={[
                        styles.messagesContent,
                        messages.length === 0 && styles.emptyMessagesContent,
                    ]}
                    keyboardShouldPersistTaps="handled"
                >
                    {messages.length === 0 ? (
                        <GrammarCheckEmptyState
                            selectedMode={selectedMode}
                            onModeChange={setSelectedMode}
                        />
                    ) : (
                        messages.map((message: Message) => (
                            <GrammarCheckMessage key={message.id} message={message} />
                        ))
                    )}

                    {isLoading && (
                        <MessageBubble
                            isUser={false}
                            message=""
                            isLoading={true}
                        />
                    )}

                </ScrollView>

                {/* Input Area */}
                {userCredits <= 0 && !isPaidUser ? (
                    <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
                ) : (
                    <InputBar
                        value={inputText}
                        onChangeText={setInputText}
                        onSend={handleSend}
                        placeholder="Enter text to check..."
                        isLoading={isLoading}
                        isListening={isListening}
                        onVoicePress={handleVoicePress}
                    />
                )}
            </KeyboardAvoidingView>

            <ChatLimitModal
                isVisible={isLimitModalVisible}
                onClose={() => setLimitModalVisible(false)}
                onNewChat={() => handleNewChat(route.name)}
                onWatchAd={() => setShowRewarded(true)}
                onSubscribe={() => navigation.navigate(ROUTES.CREDITS as any)}
                hasReachedDailyAdLimit={hasReachedDailyAdLimit}
                adsWatchedToday={adsWatchedToday}
                maxAdsPerDay={maxAdsPerDay}
                canWatchAd={userCredits <= 0 && !hasReachedDailyAdLimit}
                showUpgrade={true}

            />
        </SafeAreaView>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: themeColors.background.primary,
    },
    keyboardAvoid: {
        flex: 1,
    },
    messagesContainer: {
        flex: 1,
        backgroundColor: isDark ? themeColors.background.primary : '#F5F5F5',
    },
    messagesContent: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        gap: spacing.lg,
    },
    emptyMessagesContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
});

export default GrammarCheckScreen;
