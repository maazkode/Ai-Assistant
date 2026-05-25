import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface TravelStyle {
    id: string;
    label: string;
    color: string;
    bgColor: string;
    active: boolean;
}

interface TravelItineraryEmptyStateProps {
    onPromptSelect: (text: string) => void;
    travelStyles: TravelStyle[];
    onStyleToggle: (id: string) => void;
}

const TravelItineraryEmptyState: React.FC<TravelItineraryEmptyStateProps> = ({
    onPromptSelect,
    travelStyles,
    onStyleToggle
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    const quickPrompts = [
        { id: '1', text: 'Plan a 3-day trip to Dubai' },
        { id: '2', text: 'Weekend in Paris' },
        { id: '3', text: '7 days in Tokyo' },
        { id: '4', text: 'Beach vacation in Bali' },
        { id: '5', text: 'European tour' },
        { id: '6', text: 'Mountain adventure' },
        { id: '7', text: 'City break in New York' },
    ];

    return (
        <View style={styles.container}>
            {/* Main Title */}
            <Text style={styles.mainTitle}>Plan your perfect trip in minutes</Text>
            <Text style={styles.subtitle}>
                Create day-by-day itineraries, explore places,{'\n'}or customize your travel plan.
            </Text>

            {/* Map Illustration */}
            <View style={styles.mapContainer}>
                <View style={styles.mapFrame}>
                    <View style={styles.mapContent}>
                        {/* Map pins */}
                        <FontAwesome
                            name="location-dot"
                            size={scale(16)}
                            color={themeColors.primary}
                            style={[styles.mapPin, { top: '25%', left: '20%' }]}
                        />
                        <FontAwesome
                            name="location-dot"
                            size={scale(16)}
                            color={themeColors.primary}
                            style={[styles.mapPin, { top: '30%', right: '25%' }]}
                        />
                        <FontAwesome
                            name="location-dot"
                            size={scale(16)}
                            color={themeColors.primary}
                            style={[styles.mapPin, { bottom: '35%', left: '30%' }]}
                        />
                        <FontAwesome
                            name="location-dot"
                            size={scale(16)}
                            color={themeColors.primary}
                            style={[styles.mapPin, { bottom: '25%', right: '35%' }]}
                        />
                        <FontAwesome
                            name="location-dot"
                            size={scale(16)}
                            color={themeColors.primary}
                            style={[styles.mapPin, { top: '40%', right: '15%' }]}
                        />
                    </View>
                </View>
            </View>

            {/* Suggested Quick Prompts */}
            <Text style={styles.sectionTitle}>Suggested Quick Prompts</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickPromptsContainer}
                style={styles.quickPromptsScrollView}
            >
                {quickPrompts.map((prompt: any) => (
                    <TouchableOpacity
                        key={prompt.id}
                        style={styles.promptCard}
                        activeOpacity={0.7}
                        onPress={() => onPromptSelect(prompt.text)}
                    >
                        <Text style={styles.promptText}>{prompt.text}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* What's your travel style? */}
            <Text style={styles.sectionTitle}>What's your travel style?</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.travelStylesContainer}
                style={styles.travelStylesScrollView}
            >
                {travelStyles.map((style: TravelStyle) => (
                    <TouchableOpacity
                        key={style.id}
                        style={[
                            styles.styleChip,
                            { backgroundColor: style.bgColor },
                            style.active && { borderColor: themeColors.primary, borderWidth: 2 }
                        ]}
                        activeOpacity={0.7}
                        onPress={() => onStyleToggle(style.id)}
                    >
                        <Text style={[styles.styleText, { color: style.color }]}>
                            {style.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Bottom spacing */}
            <View style={styles.bottomSpacing} />
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    container: {
        width: '100%',
    },
    mainTitle: {
        fontSize: scaleFont(24),
        fontWeight: 'bold',
        color: themeColors.text.primary,
        marginBottom: spacing.sm,
        fontFamily: typography.fontFamily.bold,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: scaleFont(14),
        color: themeColors.text.secondary,
        lineHeight: scaleFont(20),
        marginBottom: spacing.lg,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
    },
    mapContainer: {
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    mapFrame: {
        width: scale(180),
        height: scale(180),
        backgroundColor: isDark ? '#2D3748' : '#86BCAD',
        borderRadius: moderateScale(8),
        padding: moderateScale(14),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    mapContent: {
        flex: 1,
        backgroundColor: isDark ? '#4A5568' : '#F5F5DC',
        borderRadius: moderateScale(4),
        borderWidth: moderateScale(7),
        borderColor: isDark ? '#718096' : '#D4AF7A',
        position: 'relative',
    },
    mapPin: {
        position: 'absolute',
    },
    sectionTitle: {
        fontSize: scaleFont(16),
        fontWeight: '600',
        color: themeColors.text.secondary,
        marginBottom: spacing.sm,
        fontFamily: typography.fontFamily.semiBold,
    },
    quickPromptsScrollView: {
        marginBottom: spacing.lg,
    },
    quickPromptsContainer: {
        flexDirection: 'row',
        gap: spacing.md,
        paddingRight: spacing.md,
    },
    promptCard: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(12),
        padding: moderateScale(9),
        borderWidth: 1,
        borderColor: themeColors.border.light,
        height: scale(35),
    },
    promptText: {
        fontSize: scaleFont(12),
        color: themeColors.text.primary,
        fontWeight: '500',
        fontFamily: typography.fontFamily.medium,
    },
    travelStylesScrollView: {
        marginBottom: spacing.xl,
    },
    travelStylesContainer: {
        flexDirection: 'row',
        gap: spacing.sm,
        paddingRight: spacing.md,
    },
    styleChip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: moderateScale(16),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    styleText: {
        fontSize: scaleFont(12),
        fontWeight: '500',
        fontFamily: typography.fontFamily.medium,
    },
    bottomSpacing: {
        height: spacing.md,
    },
});

export default TravelItineraryEmptyState;
