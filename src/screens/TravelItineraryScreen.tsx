import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import chatStorageService from '../services/chatStorage.service';
import {
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../theme';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { useTheme } from '../context/ThemeContext';
import { StatusBar } from 'react-native';
import type { TravelItineraryScreenProps } from '../navigation/types';
import firebaseService from '../services/firebase.service';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useChatLimit } from '../hooks';
import { useAds } from '../context/AdContext';
import {
    InputBar,
    TravelItineraryHeader,
    TravelItineraryEmptyState,
    TravelItineraryMessage,
    MessageBubble,
    ChatLimitModal,
    ChatLimitFooter,
} from '../components';
import { ROUTES } from '../navigation/routes';
import type { Message } from '../types/chat';

const TravelItineraryScreen: React.FC<TravelItineraryScreenProps> = ({ navigation, route }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const [inputText, setInputText] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [showChat, setShowChat] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>((route.params as any)?.conversationId || null);
    const scrollViewRef = useRef<ScrollView>(null);
    const lastItineraryMessageId = useRef<string | null>(null);
    const lastAiMessageId = useRef<string | null>(null);
    const lastUserMessageId = useRef<string | null>(null);
    const isFirstItinerary = useRef<boolean>(true);
    const isFocused = useIsFocused();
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

    const [travelStyles, setTravelStyles] = useState([
        { id: '1', label: 'Adventurer', active: true },
        { id: '2', label: 'Photographer', active: false },
        { id: '3', label: 'Relaxation', active: false },
        { id: '4', label: 'Luxury', active: false },
        { id: '5', label: 'Budget', active: false },
        { id: '6', label: 'Family', active: false },
        { id: '7', label: 'Solo', active: false },
        { id: '8', label: 'Romantic', active: false },
        { id: '9', label: 'Cultural', active: false },
        { id: '10', label: 'Nature', active: false },
        { id: '11', label: 'Beach', active: false },
        { id: '12', label: 'Mountain', active: false },
        { id: '13', label: 'City', active: false },
        { id: '14', label: 'Foodie', active: false },
        { id: '15', label: 'History', active: false },
        { id: '16', label: 'Nightlife', active: false },
        { id: '17', label: 'Shopping', active: false },
        { id: '18', label: 'Wellness', active: false },
        { id: '19', label: 'Wildlife', active: false },
        { id: '20', label: 'Business', active: false },
    ]);

    // Derive travel styles with colors
    const travelStylesWithColors = travelStyles.map((style: any) => ({
        ...style,
        color: style.active ? '#6366F1' : themeColors.text.primary,
        bgColor: style.active
            ? (isDark ? 'rgba(99, 102, 241, 0.2)' : '#E0E7FF')
            : themeColors.background.secondary,
    }));

    // Sync voice text to input
    useEffect(() => {
        if (isListening && voiceText) {
            setInputText(voiceText);
        }
    }, [voiceText, isListening]);

    // Initialize storage and load existing conversation if provided
    useEffect(() => {
        const initialize = async () => {
            try {
                await chatStorageService.init();
                const existingConversationId = (route.params as any)?.conversationId;
                if (existingConversationId) {
                    await loadConversation(existingConversationId);
                }
            } catch (error) {
                handleError(error);
            }
        };
        initialize();
    }, []);

    const loadConversation = async (convId: string) => {
        try {
            const storedMessages = await chatStorageService.getMessages(convId);
            const messagesWithDate: Message[] = storedMessages.map(msg => {
                const hasItineraryData = (msg.itinerary && msg.itinerary.length > 0) ||
                    (msg.recommendations && msg.recommendations.length > 0);

                return {
                    ...msg,
                    timestamp: new Date(msg.timestamp),
                    // Ensure hasItinerary is true if data exists, even if the flag itself was missing
                    hasItinerary: msg.hasItinerary || hasItineraryData
                };
            });
            setMessages(messagesWithDate);
            setConversationId(convId);
            setShowChat(true);
        } catch (error) {
            handleError(error);
        }
    };

    // Stop listening when leaving the screen
    useFocusEffect(
        React.useCallback(() => {
            return () => { };
        }, [])
    );

    // Handle scrolling for user messages - scroll to show their new prompt
    useEffect(() => {
        if (!showChat) return;

        // Find the latest user message
        const latestUserMessage = messages
            .filter((msg: Message) => msg.isUser)
            .sort((a: Message, b: Message) => parseInt(b.id) - parseInt(a.id))[0];

        // Scroll to show user's new prompt when they send it
        if (latestUserMessage && latestUserMessage.id !== lastUserMessageId.current) {
            lastUserMessageId.current = latestUserMessage.id;

            // Smoothly scroll to show the user's new prompt
            setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages, showChat]);

    // Handle scrolling only for first itinerary (scroll to top)
    useEffect(() => {
        if (!showChat) return;

        // Reset flags if there are no AI messages (fresh conversation)
        const aiMessages = messages.filter((msg: Message) => !msg.isUser);
        if (aiMessages.length === 0) {
            isFirstItinerary.current = true;
            lastAiMessageId.current = null;
            lastItineraryMessageId.current = null;
            return;
        }

        // Find the latest AI message
        const latestAiMessage = aiMessages
            .sort((a: Message, b: Message) => parseInt(b.id) - parseInt(a.id))[0];

        if (!latestAiMessage) return;

        // Only handle first itinerary scroll to top
        if (latestAiMessage.id !== lastAiMessageId.current) {
            lastAiMessageId.current = latestAiMessage.id;

            // If it's the first itinerary ever, scroll to top to show Day 1
            if (latestAiMessage.hasItinerary && isFirstItinerary.current) {
                isFirstItinerary.current = false;
                lastItineraryMessageId.current = latestAiMessage.id;

                // Reset scroll to top after content is rendered
                setTimeout(() => {
                    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
                }, 50);

                setTimeout(() => {
                    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
                }, 200);

                setTimeout(() => {
                    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
                }, 500);
            }
        }
    }, [messages, showChat]);

    const toggleTravelStyle = (id: string) => {
        setTravelStyles(prevStyles => {
            const clickedStyle = prevStyles.find(style => style.id === id);
            const isCurrentlyActive = clickedStyle?.active || false;

            return prevStyles.map((style: any) => {
                if (style.id === id) {
                    return {
                        ...style,
                        active: !isCurrentlyActive,
                    };
                } else {
                    return {
                        ...style,
                        active: false,
                    };
                }
            });
        });
    };
    const handleSend = async () => {
        if (!inputText.trim() || isLoading) return;

        if (isLimitReached(messages)) {
            showLimitAlert();
            setInputText('');
            return;
        }

        const messageText = inputText.trim();
        const timestamp = Date.now();
        const userMessage: Message = {
            id: timestamp.toString(),
            text: inputText,
            isUser: true,
            timestamp: new Date(timestamp),
        };

        setMessages(prev => [...prev, userMessage]);
        setShowChat(true);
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


        setIsLoading(true);

        try {
            // Create conversation if it doesn't exist
            let currentConversationId = conversationId;
            if (!currentConversationId) {
                const title = 'Travel: ' + messageText.substring(0, 40) + (messageText.length > 40 ? '...' : '');
                currentConversationId = await chatStorageService.createConversation('planner', title, messageText);
                setConversationId(currentConversationId);
            }

            // Save user message to storage
            await chatStorageService.saveMessage(currentConversationId, messageText, true);

            setIsLoading(true);

            const response = await firebaseService.sendTravelMessage(messageText, messages);

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                text: response.text,
                isUser: false,
                timestamp: new Date(),
                itinerary: response.itinerary,
                recommendations: response.recommendations?.map((rec: any) => ({
                    ...rec,
                    rating: rec.rating ? String(rec.rating) : undefined
                })),
                hasItinerary: (response.itinerary && response.itinerary.length > 0) || (response.recommendations && response.recommendations.length > 0),
            };

            setMessages(prev => [...prev, aiResponse]);

            // Save AI message (with itinerary metadata) to storage
            await chatStorageService.saveMessage(
                currentConversationId,
                aiResponse.text,
                false,
                undefined,
                {
                    itinerary: aiResponse.itinerary,
                    recommendations: aiResponse.recommendations,
                    hasItinerary: aiResponse.hasItinerary
                }
            );
        } catch (error: any) {
            console.log('Travel API Error:', error);
            handleError(error, {
                title: 'Travel Plan Unavailable',
                message: 'We could not generate your travel plan right now. Please check your connection and try again.',
                onRetry: handleSend,
            });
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
            <TravelItineraryHeader onBack={() => navigation.goBack()} />

            <ScrollView
                ref={scrollViewRef}
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {!showChat ? (
                    <TravelItineraryEmptyState
                        onPromptSelect={setInputText}
                        travelStyles={travelStylesWithColors}
                        onStyleToggle={toggleTravelStyle}
                    />
                ) : (
                    <View style={styles.chatContainer}>
                        {messages.map((message: Message) => (
                            <TravelItineraryMessage
                                key={message.id}
                                message={message}
                                onExpandDay={(dayData) => navigation.navigate('TravelDayDetail', { dayData })}
                            />
                        ))}
                        {isLoading && (
                            <MessageBubble
                                isUser={false}
                                message=""
                                isLoading={true}
                            />
                        )}

                    </View>
                )}
            </ScrollView>

            {userCredits <= 0 && !isPaidUser ? (
                <ChatLimitFooter onNewChat={() => setLimitModalVisible(true)} />
            ) : (
                <InputBar
                    value={inputText}
                    onChangeText={setInputText}
                    onSend={handleSend}
                    placeholder="Where are you traveling?"
                    isLoading={isLoading}
                    isListening={isListening}
                    onVoicePress={handleVoicePress}
                />
            )}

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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.md,
    },
    chatContainer: {
        paddingTop: spacing.md,
    },
});

export default TravelItineraryScreen;
