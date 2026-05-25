import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography, borderRadius } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import type { Message, Recommendation } from '../../types/chat';

interface TravelItineraryMessageProps {
    message: Message;
    onExpandDay: (dayData: any) => void;
}

const TravelItineraryMessage: React.FC<TravelItineraryMessageProps> = ({ message, onExpandDay }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const isUser = message.isUser;

    if (isUser) {
        return (
            <View style={styles.userMessageContainer}>
                <View style={styles.userBubble}>
                    <Text style={styles.userMessageText}>{message.text}</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.aiMessageContainer}>
            <View style={styles.aiAvatarContainer}>
                <FontAwesome name="robot" size={scale(18)} color={themeColors.primary} />
            </View>
            <View style={styles.aiContent}>
                <Text style={styles.aiLabel}>AI Assistant</Text>
                <View style={styles.aiBubble}>
                    <Text style={styles.aiMessageText}>{message.text}</Text>
                </View>
                {(message.hasItinerary || (message.itinerary && message.itinerary.length > 0) || (message.recommendations && message.recommendations.length > 0)) && (
                    <>
                        {message.itinerary?.map((day: any, index: number) => (
                            <View key={index} style={styles.itineraryCard}>
                                <View style={styles.itineraryHeader}>
                                    <FontAwesome name="calendar" size={scale(16)} color={themeColors.primary} />
                                    <Text style={styles.itineraryTitle}>{day.day} – {day.title}</Text>
                                </View>

                                {day.activities.map((activity: any, actIndex: number) => (
                                    <View key={actIndex} style={styles.itineraryItem}>
                                        <FontAwesome
                                            name={activity.icon || 'circle'}
                                            size={scale(14)}
                                            color={themeColors.text.tertiary}
                                        />
                                        <Text style={styles.itineraryText}>{activity.text}</Text>
                                    </View>
                                ))}

                                <TouchableOpacity
                                    style={styles.expandButton}
                                    onPress={() => onExpandDay(day)}
                                >
                                    <Text style={styles.expandButtonText}>Expand Day</Text>
                                    <FontAwesome name="arrow-right" size={scale(12)} color={themeColors.primary} />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {message.recommendations && message.recommendations.length > 0 && (
                            <View style={styles.hotelsSection}>
                                <View style={styles.hotelHeader}>
                                    <FontAwesome
                                        name="map-location-dot"
                                        size={scale(16)}
                                        color={themeColors.text.primary}
                                    />
                                    <Text style={styles.hotelTitle}>Recommended Places</Text>
                                </View>

                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hotelScroll}>
                                    {message.recommendations.map((item: Recommendation, index: number) => (
                                        <View key={index} style={styles.recommendationCard}>
                                            <View style={styles.recommendationIconContainer}>
                                                <FontAwesome
                                                    name={item.type === 'Restaurant' ? 'utensils' : 'bed'}
                                                    size={scale(24)}
                                                    color={themeColors.primary}
                                                />
                                            </View>
                                            <View style={styles.recommendationContent}>
                                                <Text style={styles.hotelName} numberOfLines={1}>{item.name ?? item.title}</Text>
                                                <Text style={styles.hotelLocation} numberOfLines={1}>{item.location}</Text>
                                                {item.rating && (
                                                    <View style={styles.ratingContainer}>
                                                        <FontAwesome name="star" size={scale(10)} color="#FBBF24" />
                                                        <Text style={styles.ratingText}>{item.rating}</Text>
                                                    </View>
                                                )}
                                            </View>
                                        </View>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </>
                )}
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    userMessageContainer: {
        alignSelf: 'flex-end',
        maxWidth: '80%',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.md,
    },
    userBubble: {
        backgroundColor: isDark ? themeColors.primary : '#6366F1',
        borderRadius: moderateScale(16),
        padding: spacing.md,
        borderBottomRightRadius: moderateScale(4),
    },
    userMessageText: {
        fontSize: scaleFont(14),
        color: '#FFFFFF',
        lineHeight: scaleFont(20),
        fontFamily: typography.fontFamily.regular,
    },
    aiMessageContainer: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.md,
        alignItems: 'flex-start',
    },
    aiAvatarContainer: {
        width: scale(32),
        height: scale(32),
        borderRadius: moderateScale(16),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E0E7FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    aiContent: {
        flex: 1,
    },
    aiLabel: {
        fontSize: scaleFont(12),
        fontWeight: '600',
        color: themeColors.text.secondary,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.semiBold,
    },
    aiBubble: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        padding: spacing.md,
        borderTopLeftRadius: moderateScale(4),
        marginBottom: spacing.md,
    },
    aiMessageText: {
        fontSize: scaleFont(14),
        color: themeColors.text.primary,
        lineHeight: scaleFont(20),
        fontFamily: typography.fontFamily.regular,
    },
    // Itinerary Card Styles
    itineraryCard: {
        backgroundColor: themeColors.background.primary,
        borderRadius: moderateScale(12),
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    itineraryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    itineraryTitle: {
        fontSize: scaleFont(15),
        fontWeight: 'bold',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    itineraryItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },
    itineraryText: {
        flex: 1,
        fontSize: scaleFont(13),
        color: themeColors.text.secondary,
        lineHeight: scaleFont(18),
        fontFamily: typography.fontFamily.regular,
    },
    expandButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: spacing.xs,
        marginTop: spacing.sm,
    },
    expandButtonText: {
        fontSize: scaleFont(13),
        color: themeColors.primary,
        fontWeight: '600',
        fontFamily: typography.fontFamily.semiBold,
    },
    // Recommendations/Hotels Styles
    hotelsSection: {
        marginTop: spacing.sm,
    },
    hotelHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.sm,
    },
    hotelTitle: {
        fontSize: scaleFont(14),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
    hotelScroll: {
        marginBottom: spacing.sm,
    },
    recommendationCard: {
        flexDirection: 'row',
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(12),
        padding: spacing.sm,
        marginRight: spacing.md,
        width: scale(220),
        borderWidth: 1,
        borderColor: themeColors.border.light,
        alignItems: 'center',
    },
    recommendationIconContainer: {
        width: scale(40),
        height: scale(40),
        borderRadius: moderateScale(8),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E0E7FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    recommendationContent: {
        flex: 1,
    },
    hotelName: {
        fontSize: scaleFont(13),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
        marginBottom: 2,
    },
    hotelLocation: {
        fontSize: scaleFont(11),
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        marginBottom: 2,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ratingText: {
        fontSize: scaleFont(11),
        color: '#FBBF24',
        fontWeight: '600',
    },
});

export default TravelItineraryMessage;
