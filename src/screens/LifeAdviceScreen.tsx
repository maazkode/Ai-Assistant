import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import {
    View,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    StatusBar,
    Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import { useAds } from '../context/AdContext';
import {
    InputBar,
    MessageBubble,
    LifeAdviceHeader,
    LifeAdviceEmptyState,
    ChatLimitModal,
    ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import { spacing, typography } from '../theme';
import { moderateScale } from '../utils/responsive';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { getKeyboardBehavior, getKeyboardOffset } from '../utils/safeArea';
import type { LifeAdviceScreenProps } from '../navigation/types';
import firebaseService from '../services/firebase.service';
import chatStorageService from '../services/chatStorage.service';
import type { Message } from '../types/chat';

const LifeAdviceScreen: React.FC<LifeAdviceScreenProps> = ({ navigation, route }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const existingConversationId = (route.params as any)?.conversationId;
    const { initialPrompt } = route.params || {};
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState(initialPrompt || '');
    const [isLoading, setIsLoading] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(existingConversationId || null);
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

    useEffect(() => {
        if (isListening && voiceText) {
            setInputText(voiceText);
        }
    }, [voiceText, isListening]);

    useFocusEffect(
        React.useCallback(() => {
            return () => { };
        }, [])
    );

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

    useEffect(() => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages]);

    const loadConversation = async (convId: string) => {
        try {
            const storedMessages = await chatStorageService.getMessages(convId);
            const messagesWithDate: Message[] = storedMessages.map((msg: any) => ({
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
            let currentConversationId = conversationId;
            if (!currentConversationId) {
                const title = 'Advice: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
                currentConversationId = await chatStorageService.createConversation('lifeAdvice', title, messageText);
                setConversationId(currentConversationId);
            }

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


            await chatStorageService.saveMessage(currentConversationId, messageText, true);

            setIsLoading(true);

            const aiMessageId = (Date.now() + 1).toString();

            const response = await firebaseService.sendLifeAdviceMessageStream(
                messageText,
                messages,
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

            await chatStorageService.saveMessage(currentConversationId, response, false, undefined);
        } catch (error) {
            handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputFocus = () => {
        // No action needed on focus - keep empty state visible until first message is sent
    };

    return (
        <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
            <StatusBar
                barStyle={isDark ? "light-content" : "dark-content"}
                backgroundColor={themeColors.background.primary}
            />

            <LifeAdviceHeader onBack={() => navigation.goBack()} />

            <KeyboardAvoidingView
                style={styles.keyboardAvoid}
                // behavior={getKeyboardBehavior()}
                keyboardVerticalOffset={getKeyboardOffset()}
            >
                {/* Messages Area */}
                <View style={styles.messagesContainer}>
                    {messages.length === 0 ? (
                        <View style={styles.emptyMessagesContent}>
                            <LifeAdviceEmptyState onSelectSuggestion={setInputText} />
                        </View>
                    ) : (
                        <ScrollView
                            ref={scrollViewRef}
                            style={styles.messagesContainer}
                            contentContainerStyle={styles.messagesContent}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {messages.map((message: Message) => (
                                <MessageBubble
                                    key={message.id}
                                    message={message.text}
                                    isUser={message.isUser}
                                    userBubbleColor={message.isUser ? (isDark ? themeColors.primary : themeColors.background.tertiary) : undefined}
                                    userTextColor={message.isUser ? (isDark ? themeColors.white : themeColors.text.primary) : undefined}
                                    aiBubbleColor={!message.isUser ? (isDark ? themeColors.background.secondary : themeColors.background.secondary) : undefined}
                                    aiTextColor={!message.isUser ? (isDark ? themeColors.text.primary : themeColors.text.primary) : undefined}
                                />
                            ))}
                            {isLoading && (
                                <MessageBubble
                                    isUser={false}
                                    message=""
                                    isLoading={true}
                                />
                            )}

                        </ScrollView>
                    )}
                </View>

                {/* Input Area */}
                <View>
    

                    {userCredits <= 0 && !isPaidUser ? (
                        <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
                    ) : (
                        <InputBar
                            value={inputText}
                            onChangeText={setInputText}
                            onSend={handleSend}
                            onFocus={handleInputFocus}
                            placeholder="Type what's on your mind..."
                            isLoading={isLoading}
                            isListening={isListening}
                            onVoicePress={async () => {
                                if (!isListening) {
                                    resetText();
                                    setInputText('');
                                }
                                await toggleListening(isFocused, route.name);
                            }}
                        />
                    )}
                </View>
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
        backgroundColor: themeColors.background.primary,
    },
    messagesContent: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        paddingBottom: spacing.xl,
    },
    emptyMessagesContent: {
        flex: 1,
        justifyContent: 'center',
    },

});

export default LifeAdviceScreen;
