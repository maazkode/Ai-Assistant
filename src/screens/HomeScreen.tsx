import { handleError } from '../utils/errorHandler';
import React from 'react';
import {
    View,
    ScrollView,
    StyleSheet,
    StatusBar,
    TouchableOpacity,
    Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGlobalVoiceToText } from '../context/VoiceToTextContext';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { FirebaseAuthTypes, getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import firebaseService from '../services/firebase.service';
import { getCurrentUser } from '../services/googleAuth.service';
import { handleUserSignIn } from '../services/firebaseUserHandler';
import { useTheme } from '../context/ThemeContext';
import {
    Header,
    SearchBar,
    FeatureCard,
    HistoryCard,
    SuggestionCard,
    SectionHeader,
    ChatLimitModal,
} from '../components';
import Ford9NativeAd from '../components/Ford9native/Ford9NativeAd';
import { colors, spacing, typography } from '../theme';
import { isTablet, moderateScale } from '../utils/responsive';
import { useOrientation } from '../hooks/useOrientation';
import { SAFE_AREA_EDGES, STATUS_BAR_CONFIG } from '../utils/safeArea';
import type { HomeScreenProps } from '../navigation/types';
import { ROUTES } from '../navigation/routes';
import chatStorageService, { type Conversation } from '../services/chatStorage.service';
import { userChatService } from '../services/userChatService';
import { useAds } from '../context/AdContext';
import { useChatLimit } from '../hooks';


const HomeScreen: React.FC<HomeScreenProps> = ({ navigation, route }) => {
    const { isDark, colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);
    const { isLandscape } = useOrientation();
    const isFocused = useIsFocused();
    const columns = 3;
    const [recentConversations, setRecentConversations] = React.useState<Conversation[]>([]);
    const [user, setUser] = React.useState<FirebaseAuthTypes.User | null>(getCurrentUser());


    // Listen for auth state changes
    React.useEffect(() => {
        const auth = getAuth();
        const unsubscribe = onAuthStateChanged(auth, async (userState: FirebaseAuthTypes.User | null) => {
            setUser(userState);
            if (userState) {
                // THE ONLY SOURCE OF TRUTH: handles Creation, Restore, Update, FCM, and Daily Rewards
                handleUserSignIn().catch((err: any) =>
                    console.log('[HomeScreen] Error handling user sign-in:', err)
                );
                
                // Fetch chats on app load
                try {
                    const chats = await userChatService.getChats(userState.uid);
                    console.log('Fetched user chats:', chats);
                } catch (error) {
                    console.log('Error fetching user chats:', error);
                }
            }
        });
        return unsubscribe; // unsubscribe on unmount
    }, []);




    const {
        text: voiceText,
        isListening,
        toggleListening,
        resetText
    } = useGlobalVoiceToText();

    // Stop listening when leaving the screen
    useFocusEffect(
        React.useCallback(() => {
            // Logic moved to global VoiceToTextProvider to avoid race conditions
            return () => { };
        }, [])
    );

    // Calculate card width based on columns
    const cardWidthPercentage = `${(100 / columns) - 2}%` as const;

    const { inputCount, setShowRewarded } = useAds();
    const {
        isPaidUser,
        isLimitModalVisible,
        setLimitModalVisible,
        handleNewChat,
        MAX_USER_PROMPTS,
        inputCount: sessionCount,
        hasReachedDailyAdLimit,
        userCredits,
        adsWatchedToday,
        maxAdsPerDay,
        isSubscription,
    } = useChatLimit();



    const checkLimitAndNavigate = (navigateFn: () => void) => {
        console.log(`[HomeScreen] Credits: ${userCredits}, HasReachedDailyAdLimit: ${hasReachedDailyAdLimit}`);
        if (userCredits <= 0) {
            console.log('[HomeScreen] Zero credits. Showing modal.');
            setLimitModalVisible(true);
            return;
        }
        navigateFn();
    };

    // Load recent conversations on mount and when screen is focused
    React.useEffect(() => {
        const loadRecentChats = async () => {
            try {
                await chatStorageService.init();
                const conversations = await chatStorageService.getAllConversations();
                // Get the most recent conversations
                setRecentConversations(conversations.slice(0, 10));
            } catch (error) {
                handleError(error);
            }
        };

        loadRecentChats();

        // Reload when screen comes into focus
        const unsubscribe = navigation.addListener('focus', () => {
            loadRecentChats();
        });

        return unsubscribe;
    }, [navigation]);

    // Convert conversation to history card gradient colors
    const getGradientForType = (type: string): string[] => {
        if (type === 'cooking') {
            return ['#065F46', '#10B981', '#6EE7B7'];
        } else if (type === 'rewrite') {
            return ['#581C87', '#8B5CF6', '#C4B5FD'];
        } else if (type === 'explain') {
            return ['#F59E0B', '#FBBF24', '#FDE68A']; // Yellow/amber gradient for explain
        } else if (type === 'brainstorm') {
            return ['#7C3AED', '#A78BFA', '#DDD6FE']; // Purple gradient for brainstorm
        } else if (type === 'lifeAdvice') {
            return ['#BE123C', '#E11D48', '#FDA4AF']; // Rose/Pink gradient for life advice
        } else if (type === 'grammar') {
            return ['#1E3A8A', '#3B82F6', '#93C5FD']; // Blue gradient for grammar
        } else if (type === 'quickAnswer') {
            return ['#92400E', '#F59E0B', '#FDE047']; // Amber/Yellow for quick answer
        } else if (type === 'summarize') {
            return ['#065F46', '#059669', '#34D399']; // Green gradient for summarize
        } else if (type === 'planner') {
            return ['#0F766E', '#14B8A6', '#99F6E4']; // Teal gradient for travel planner
        } else if (type === 'code') {
            return ['#1E1B4B', '#4338CA', '#A5B4FC']; // Indigo gradient for code helper
        } else if (type === 'translate') {
            return ['#0F766E', '#14B8A6', '#5EEAD4']; // Teal/Cyan gradient for translate
        } else if (type === 'recommendations') {
            return ['#92400E', '#D97706', '#FCD34D']; // Amber/Orange gradient for recommendations
        }
        return ['#4B5563', '#6B7280', '#9CA3AF']; // Gray default for others
    };

    // Format timestamp for display
    const formatTimestamp = (timestamp: number): string => {
        const now = Date.now();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) {
            return minutes <= 1 ? 'Just now' : `${minutes} min ago`;
        } else if (hours < 24) {
            return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return `${days} days ago`;
        } else {
            return new Date(timestamp).toLocaleDateString();
        }
    };

    // Feature cards data (ordered for 3-column grid):
    // Row 1: Rewrite Text | Grammar Check | Summarize
    // Row 2: Explain | Quick Answer | Code Helper
    // Row 3: Brainstorm | Translate | Life Advice
    // Row 4: Recommendations | Cooking Help | Travel Itinerary
    const features = [
        {
            id: '1',
            icon: 'pen-to-square',
            title: 'Rewrite Text',
            description: 'Improve writing',
            iconColor: colors.feature.rewrite,
        },
        {
            id: '10',
            icon: 'spell-check',
            title: 'Grammar Check',
            description: 'Fix mistakes',
            iconColor: colors.feature.cooking,
        },
        {
            id: '6',
            icon: 'file-lines',
            title: 'Summarize',
            description: 'Simplify text',
            iconColor: colors.feature.summarize,
        },
        {
            id: '3',
            icon: 'circle-question',
            title: 'Explain',
            description: 'Simplify concepts',
            iconColor: colors.feature.explain,
        },
        {
            id: '4',
            icon: 'lightbulb',
            title: 'Quick Answer',
            description: 'Factual questions',
            iconColor: colors.feature.brainstorm,
        },
        {
            id: '13',
            icon: 'code',
            title: 'Code Helper',
            description: 'Write & debug',
            iconColor: colors.feature.code,
        },
        {
            id: '5',
            icon: 'wand-magic-sparkles',
            title: 'Brainstorm',
            description: 'Content ideas',
            iconColor: colors.feature.brainstorm,
        },
        {
            id: '7',
            icon: 'language',
            title: 'Translate',
            description: 'Any language',
            iconColor: colors.feature.translate,
        },
        {
            id: '9',
            icon: 'heart-pulse',
            title: 'Life Advice',
            description: 'Personal tips',
            iconColor: colors.feature.travel,
        },
        {
            id: '11',
            icon: 'thumbs-up',
            title: 'Recommendations',
            description: 'Get suggestions',
            iconColor: colors.feature.rewrite,
        },
        {
            id: '2',
            icon: 'utensils',
            title: 'Cooking Help',
            description: 'Recipes & guides',
            iconColor: colors.feature.cooking,
        },
        {
            id: '12',
            icon: 'location-dot',
            title: 'Travel Itinerary',
            description: 'Plan trips',
            iconColor: colors.feature.travel,
        },
    ];

    // Suggestion cards data
    const suggestions = [
        {
            id: '1',
            icon: 'envelope',
            title: 'Make my email more polite and professional',
        },
        {
            id: '2',
            icon: 'dumbbell',
            title: 'Create a 4-week beginner workout plan',
        },
        {
            id: '3',
            icon: 'mobile-screen',
            title: 'Why does my phone battery drain so fast?',
        },
        {
            id: '4',
            icon: 'pen-fancy',
            title: 'Give me 5 blog post ideas about personal finance',
        },
    ];
    // Prompt templates for suggestions
    const SUGGESTION_PROMPTS: Record<string, string> = {
        '1': "Rewrite the following email to sound more polite and professional:\n\n[User paste email here]",
        '2': "Create a 4-week beginner workout plan for someone who wants to improve fitness. Include weekly structure and simple exercises.",
        '3': "My phone battery drains very quickly. What are the possible reasons and how can I fix it?",
        '4': "Give me 5 engaging blog post ideas about personal finance for beginners.",
    };

    const handleFeaturePress = (featureTitle: string, featureId: string) => {
        console.log('Feature pressed:', featureTitle);

        const navigateToFeature = () => {
            // Special handling for Rewrite Text - navigate to dedicated rewrite screen
            if (featureId === '1') {
                navigation.navigate(ROUTES.REWRITE, {});
                return;
            }

            // Special handling for Cooking Help - navigate to dedicated cooking chat
            if (featureId === '2') {
                navigation.navigate(ROUTES.COOKING_CHAT, {});
                return;
            }

            // Special handling for Explain - navigate to dedicated explain screen
            if (featureId === '3') {
                navigation.navigate(ROUTES.EXPLAIN, {});
                return;
            }

            // Special handling for Quick Answer - navigate to dedicated quick answer screen
            if (featureId === '4') {
                navigation.navigate(ROUTES.QUICK_ANSWER, {});
                return;
            }


            // Special handling for Brainstorm - navigate to dedicated brainstorm screen
            if (featureId === '5') {
                navigation.navigate(ROUTES.BRAINSTORM, {});
                return;
            }
            if (featureId === '6') {
                navigation.navigate(ROUTES.SUMMARIZE, {});
                return;
            }

            // Special handling for Grammar Check - navigate to dedicated grammar check screen
            if (featureId === '10') {
                navigation.navigate(ROUTES.GRAMMAR_CHECK, {});
                return;
            }

            // Special handling for Life Advice - navigate to dedicated life advice screen
            if (featureId === '9') {
                navigation.navigate(ROUTES.LIFE_ADVICE, {});
                return;
            }

            // Special handling for Recommendations - navigate to recommendations screen
            if (featureId === '11') {
                navigation.navigate(ROUTES.RECOMMENDATIONS as any, {});
                return;
            }

            // Special handling for Travel Itinerary - navigate to travel itinerary screen
            if (featureId === '12') {
                navigation.navigate(ROUTES.TRAVEL_ITINERARY as any, {});
                return;
            }

            // Special handling for Translate - navigate to translate screen
            if (featureId === '7') {
                navigation.navigate(ROUTES.TRANSLATE, {});
                return;
            }

            // Special handling for Code Helper - navigate to code helper screen
            if (featureId === '13') {
                navigation.navigate(ROUTES.CODE_HELPER, {});
                return;
            }


            // For other features, navigate to general chat
            navigation.navigate(ROUTES.CHAT, {
                initialMessage: `Help me with ${featureTitle}`,
            });
        };

        checkLimitAndNavigate(navigateToFeature);
    };



    const handleHistoryPress = async (conversation: Conversation) => {
        console.log('History pressed:', conversation.title);

        // Navigate to the appropriate chat screen based on conversation type
        if (conversation.type === 'cooking') {
            navigation.navigate(ROUTES.COOKING_CHAT, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'rewrite') {
            navigation.navigate(ROUTES.REWRITE, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'explain') {
            navigation.navigate(ROUTES.EXPLAIN, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'brainstorm') {
            navigation.navigate(ROUTES.BRAINSTORM, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'grammar') {
            navigation.navigate(ROUTES.GRAMMAR_CHECK, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'lifeAdvice') {
            navigation.navigate(ROUTES.LIFE_ADVICE, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'planner') {
            navigation.navigate(ROUTES.TRAVEL_ITINERARY as any, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'translate') {
            navigation.navigate(ROUTES.TRANSLATE as any, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'recommendations') {
            navigation.navigate(ROUTES.RECOMMENDATIONS as any, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'code') {
            navigation.navigate(ROUTES.CODE_HELPER as any, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'quickAnswer') {
            navigation.navigate(ROUTES.QUICK_ANSWER as any, {
                conversationId: conversation.id,
            });
        } else if (conversation.type === 'summarize') {
            navigation.navigate(ROUTES.SUMMARIZE as any, {
                conversationId: conversation.id,
            });
        } else {
            navigation.navigate(ROUTES.CHAT as any, {
                conversationId: conversation.id,
            });
        }
    };

    const handleSuggestionPress = (suggestionId: string) => {
        const suggestionPrompt = SUGGESTION_PROMPTS[suggestionId];
        console.log('Suggestion pressed:', suggestionId);
        checkLimitAndNavigate(() => {
            if (suggestionId === '1') {
                navigation.navigate(ROUTES.REWRITE, {
                    initialPrompt: suggestionPrompt,
                });
            } else if (suggestionId === '2') {
                navigation.navigate(ROUTES.CHAT, {
                    initialPrompt: suggestionPrompt,
                });
            } else if (suggestionId === '3') {
                navigation.navigate(ROUTES.EXPLAIN, {
                    initialPrompt: suggestionPrompt,
                });
            } else if (suggestionId === '4') {
                navigation.navigate(ROUTES.BRAINSTORM, {
                    initialPrompt: suggestionPrompt,
                });
            } else {
                navigation.navigate(ROUTES.CHAT, {
                    initialPrompt: suggestionPrompt,
                });
            }
        });
    };

    return (
        <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >


                {/* Header */}
                <Header
                    userName={user?.displayName?.split(' ')[0] || "User"}
                    userAvatar={user?.photoURL ? { uri: user.photoURL } : undefined}
                    credits={userCredits}
                    isPremium={isSubscription}
                    onAvatarPress={() => console.log('Avatar pressed')}

                    onSettingsPress={() => navigation.navigate(ROUTES.SETTINGS)}
                    onCreditsPress={() => navigation.navigate(ROUTES.PREMIUM_PAYWALL as any)}
                />

                {/* Search Bar - Make it pressable */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                        console.log('Search bar pressed');
                        navigation.navigate(ROUTES.SEARCH);
                    }}
                >
                    <View pointerEvents="none">
                        <SearchBar
                            editable={false}
                        />
                    </View>
                </TouchableOpacity>


                {/* Feature Cards Grid - Top half */}
                <View style={[styles.featuresGrid, { marginBottom: 0 }]}>
                    {features.slice(0, 6).map((feature) => (
                        <FeatureCard
                            key={feature.id}
                            icon={feature.icon}
                            title={feature.title}
                            description={feature.description}
                            iconColor={feature.iconColor}
                            onPress={() => handleFeaturePress(feature.title, feature.id)}
                            style={{ width: cardWidthPercentage as any }}
                        />
                    ))}
                </View>

                {/* Native Ad between feature groups - HIDE FOR PAID USERS */}
                {!isPaidUser && (
                    <Ford9NativeAd
                        imageHeight={moderateScale(160)}
                        style={styles.fullWidthAd}
                    />
                )}

                {/* Feature Cards Grid - Bottom half */}
                <View style={[styles.featuresGrid, { marginTop: 0 }]}>
                    {features.slice(6).map((feature) => (
                        <FeatureCard
                            key={feature.id}
                            icon={feature.icon}
                            title={feature.title}
                            description={feature.description}
                            iconColor={feature.iconColor}
                            onPress={() => handleFeaturePress(feature.title, feature.id)}
                            style={{ width: cardWidthPercentage as any }}
                        />
                    ))}
                </View>

                {/* Continue Where You Left Off Section - Only show if there are conversations */}
                {recentConversations.length > 0 && (
                    <>
                        <SectionHeader title="Continue Where You Left Off" style={styles.sectionHeader} />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.horizontalScrollContent}
                            style={styles.horizontalScroll}
                        >
                            {recentConversations.map((conversation) => (
                                <HistoryCard
                                    key={conversation.id}
                                    title={conversation.title}
                                    timestamp={formatTimestamp(conversation.updatedAt)}
                                    gradient={getGradientForType(conversation.type)}
                                    conversationType={conversation.type}
                                    preview={conversation.preview}
                                    onPress={() => handleHistoryPress(conversation)}
                                />
                            ))}
                        </ScrollView>
                    </>
                )}




                {/* Bottom padding */}
                <View style={styles.bottomPadding} />
            </ScrollView>

            <ChatLimitModal
                isVisible={isLimitModalVisible}
                onClose={() => setLimitModalVisible(false)}
                onNewChat={() => handleNewChat(ROUTES.CHAT)}
                onWatchAd={() => setShowRewarded(true)}
                onSubscribe={() => navigation.navigate(ROUTES.PREMIUM_PAYWALL as any)}
                hasReachedDailyAdLimit={hasReachedDailyAdLimit}
                adsWatchedToday={adsWatchedToday}
                maxAdsPerDay={maxAdsPerDay}
                canWatchAd={userCredits <= 0 && !hasReachedDailyAdLimit}
                showUpgrade={true}

            />
        </SafeAreaView>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: themeColors.background.primary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
    },
    featuresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: moderateScale(20),
        marginBottom: moderateScale(12),
    },
    sectionHeader: {
        // can add themed margins if needed
    },
    horizontalScroll: {
    },
    horizontalScrollContent: {
        paddingRight: spacing.lg,
    },
    bottomPadding: {
        height: spacing.xl,
    },
    fullWidthAd: {
        width: '100%',
        marginTop: moderateScale(4),
        marginBottom: moderateScale(12),
        borderRadius: 12,
        overflow: 'hidden',
    },
});

export default HomeScreen;
