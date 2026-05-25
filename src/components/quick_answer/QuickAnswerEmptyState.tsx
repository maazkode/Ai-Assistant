import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const QuickAnswerEmptyState: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.emptyState}>
            {/* Icon with Circle Background */}
            <View style={styles.iconCircle}>
                <Text style={styles.icon}>⚡</Text>
            </View>

            {/* Main Heading */}
            <Text style={styles.emptyTitle}>Need a quick fact?</Text>

            {/* Subtitle */}
            <Text style={styles.emptySubtitle}>
                Instant answers to your factual questions. No fluff, just facts.
            </Text>

            {/* Feature Cards */}
            <View style={styles.featuresContainer}>
                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>🌍</Text>
                    </View>
                    <Text style={styles.featureText}>Geography & Places</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>⚗️</Text>
                    </View>
                    <Text style={styles.featureText}>Science & Chemistry</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📅</Text>
                    </View>
                    <Text style={styles.featureText}>History & Dates</Text>
                </View>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyState: {
        flex: 1,
        alignItems: 'center',
    },
    iconCircle: {
        width: moderateScale(120),
        height: moderateScale(120),
        borderRadius: moderateScale(60),
        backgroundColor: isDark ? 'rgba(124, 58, 237, 0.15)' : '#F3E8FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.xl,
        marginBottom: spacing.lg,
    },
    icon: {
        fontSize: moderateScale(56),
    },
    emptyTitle: {
        fontSize: moderateScale(26),
        fontWeight: '700',
        color: themeColors.text.primary,
        textAlign: 'center',
        marginBottom: spacing.md,
        lineHeight: moderateScale(32),
        fontFamily: typography.fontFamily.bold,
    },
    emptySubtitle: {
        fontSize: moderateScale(15),
        color: themeColors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: moderateScale(22),
        fontFamily: typography.fontFamily.regular,
    },
    featuresContainer: {
        width: '100%',
        gap: spacing.sm,
        marginBottom: spacing.xl,
    },
    featureCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(12),
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
        height: moderateScale(60),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    featureIconContainer: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(22),
        backgroundColor: isDark ? 'rgba(124, 58, 237, 0.2)' : '#F3E8FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureIcon: {
        fontSize: moderateScale(18),
    },
    featureText: {
        fontSize: moderateScale(16),
        fontWeight: '500',
        color: themeColors.text.primary,
        flex: 1,
        fontFamily: typography.fontFamily.medium,
    },
});

export default QuickAnswerEmptyState;
