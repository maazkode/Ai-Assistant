import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface SuggestionChip {
    id: string;
    label: string;
    icon: string;
    color: string;
    backgroundColor: string;
    prompt: string;
}

interface LifeAdviceEmptyStateProps {
    onSelectSuggestion: (prompt: string) => void;
}

const LifeAdviceEmptyState: React.FC<LifeAdviceEmptyStateProps> = ({ onSelectSuggestion }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    const suggestionChips: SuggestionChip[] = [
        {
            id: '1',
            label: 'Stress & Anxiety',
            icon: 'leaf',
            color: isDark ? '#EAB308' : '#854D0E',
            backgroundColor: isDark ? 'rgba(234, 179, 8, 0.15)' : '#FEF9C3',
            prompt: 'I need help managing my stress and anxiety.',
        },
        {
            id: '2',
            label: 'Relationships',
            icon: 'heart',
            color: isDark ? '#F472B6' : '#9D174D',
            backgroundColor: isDark ? 'rgba(244, 114, 182, 0.15)' : '#FCE7F3',
            prompt: 'I need advice about a relationship issue.',
        },
        {
            id: '3',
            label: 'Career & Purpose',
            icon: 'briefcase',
            color: isDark ? '#60A5FA' : '#1E40AF',
            backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : '#DBEAFE',
            prompt: 'I feel stuck in my career and need guidance.',
        },
        {
            id: '4',
            label: 'Self-Confidence',
            icon: 'star',
            color: isDark ? '#FBBF24' : '#92400E',
            backgroundColor: isDark ? 'rgba(251, 191, 36, 0.15)' : '#FEF3C7',
            prompt: 'How can I build more self-confidence?',
        },
        {
            id: '5',
            label: 'Motivation & Habits',
            icon: 'fire',
            color: isDark ? '#F97316' : '#9A3412',
            backgroundColor: isDark ? 'rgba(249, 115, 22, 0.15)' : '#FFEDD5',
            prompt: 'I am struggling with motivation and building good habits.',
        },
        {
            id: '6',
            label: 'Life Decisions',
            icon: 'scale-balanced',
            color: isDark ? '#38BDF8' : '#075985',
            backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : '#E0F2FE',
            prompt: 'I have a big life decision to make and need guidance.',
        },
        {
            id: '7',
            label: 'Burnout',
            icon: 'battery-quarter',
            color: isDark ? '#F97373' : '#7F1D1D',
            backgroundColor: isDark ? 'rgba(248, 113, 113, 0.15)' : '#FEE2E2',
            prompt: 'I feel burnt out and exhausted. How can I recover?',
        },
        {
            id: '8',
            label: 'Loneliness',
            icon: 'user',
            color: isDark ? '#A5B4FC' : '#3730A3',
            backgroundColor: isDark ? 'rgba(165, 180, 252, 0.15)' : '#E0E7FF',
            prompt: 'I have been feeling lonely and disconnected lately.',
        },
    ];

    return (
        <View style={styles.emptyState}>
            {/* Header Section */}
            <View style={styles.emptyHeader}>
                <View style={styles.headerIconContainer}>
                    <FontAwesome
                        name="leaf"
                        size={moderateScale(32)}
                        color="#A78BFA"
                    />
                </View>
                <Text style={styles.emptyTitle}>Life Advice</Text>
                <Text style={styles.emptySubtitle}>
                    Find balance, purpose, and clarity — one{'\n'}question at a time.
                </Text>
            </View>

            {/* <View style={styles.divider} /> */}

            {/* Main Content */}
            <View style={styles.emptyContent}>
                {/* Illustration Placeholder */}
                <View style={styles.illustrationContainer}>
                    <Image
                        source={require('../../../assets/images/life_advice.png')}
                        style={styles.illustrationImage}
                        resizeMode="cover"
                    />
                </View>

                <Text style={styles.promptTitle}>What's on your mind today?</Text>
            

                {/* Suggestion Chips */}
                <View style={styles.chipsGrid}>
                    {suggestionChips.map((chip) => (
                        <TouchableOpacity
                            key={chip.id}
                            style={[styles.chip, { backgroundColor: chip.backgroundColor }]}
                            onPress={() => onSelectSuggestion(chip.prompt)}
                            activeOpacity={0.7}
                        >
                            <FontAwesome
                                name={chip.icon as any}
                                size={moderateScale(14)}
                                color={chip.color}
                                style={styles.chipIcon}
                            />
                            <Text
                                style={[styles.chipText, { color: chip.color }]}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {chip.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.privacyText}>
                    Your thoughts stay private. Every conversation is safe here.
                </Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyState: {
        flex: 1,
        backgroundColor: themeColors.background.primary,
        paddingHorizontal: spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyHeader: {
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    headerIconContainer: {
        marginBottom: spacing.sm,
    },
    emptyTitle: {
        fontSize: moderateScale(24),
        fontWeight: '700',
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.bold,
    },
    emptySubtitle: {
        fontSize: moderateScale(14),
        color: themeColors.text.secondary,
        textAlign: 'center',
        lineHeight: moderateScale(20),
        fontFamily: typography.fontFamily.regular,
    },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: themeColors.border.light,
        marginBottom: spacing.xl,
    },
    emptyContent: {
        width: '100%',
        alignItems: 'center',
    },
    illustrationContainer: {
        width: moderateScale(200),
        height: moderateScale(200),
        backgroundColor: isDark ? themeColors.background.tertiary : '#F5F5DC', // Beige
        borderRadius: moderateScale(8),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xl,
        position: 'relative',
        overflow: 'hidden',
    },
    illustrationImage: {
        width: '100%',
        height: '100%',
    },
    promptTitle: {
        fontSize: moderateScale(18),
        fontWeight: '600',
        color: themeColors.text.primary,
        marginBottom: spacing.sm,
        fontFamily: typography.fontFamily.semiBold,
    },
    promptSubtitle: {
        fontSize: moderateScale(14),
        color: themeColors.text.secondary,
        textAlign: 'center',
        lineHeight: moderateScale(20),
        marginBottom: spacing.xl,
        fontFamily: typography.fontFamily.regular,
        paddingHorizontal: spacing.lg,
    },
    chipsGrid: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        columnGap: spacing.sm,
        rowGap: spacing.sm,
        marginBottom: spacing.xl,
        paddingHorizontal: spacing.xs,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(10),
        paddingVertical: moderateScale(6),
        borderRadius: moderateScale(20),
        gap: spacing.xs,
        flexBasis: '48%',
    },
    chipIcon: {
        marginRight: 2,
    },
    chipText: {
        fontSize: moderateScale(13),
        fontWeight: '500',
        fontFamily: typography.fontFamily.medium,
    },
    privacyText: {
        fontSize: moderateScale(12),
        color: themeColors.text.tertiary,
        textAlign: 'center',
        fontFamily: typography.fontFamily.regular,
    },
});

export default LifeAdviceEmptyState;
