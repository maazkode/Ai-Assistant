import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const CookingEmptyState: React.FC = () => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.emptyStateContainer}>
            <View style={styles.headerContainer}>
                <View style={styles.cookingPotIconContainer}>
                    <Text style={styles.cookingPotEmoji}>🍳</Text>
                </View>
                <Text style={styles.title}>Cooking Chatbot</Text>
                <Text style={styles.subtitle}>Your smart kitchen buddy.</Text>
            </View>

            <View style={styles.descriptionContainer}>
                <Text style={styles.description}>
                    I can help you cook, plan meals, or find recipes.
                </Text>
                <Text style={styles.question}>What do you want to make today?</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    emptyStateContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: moderateScale(60),
    },
    cookingPotIconContainer: {
        width: moderateScale(180),
        height: moderateScale(180),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
    },
    cookingPotEmoji: {
        fontSize: moderateScale(120),
    },
    title: {
        fontSize: typography.fontSize['3xl'],
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
        marginBottom: spacing.xs,
    },
    subtitle: {
        fontSize: typography.fontSize.xl,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
    },
    descriptionContainer: {
        alignItems: 'center',
    },
    description: {
        fontSize: typography.fontSize.lg,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    question: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.semiBold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
        textAlign: 'center',
    },
});

export default CookingEmptyState;
