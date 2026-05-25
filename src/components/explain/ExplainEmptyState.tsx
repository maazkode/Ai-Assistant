import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const ExplainEmptyState: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.emptyState}>
            {/* Lightbulb Icon with Circle Background */}
            <View style={styles.iconCircle}>
                <Text style={styles.lightbulbIcon}>💡</Text>
            </View>

            {/* Main Heading */}
            <Text style={styles.emptyTitle}>Let's make things easier to grasp!</Text>

            {/* Subtitle */}
            <Text style={styles.emptySubtitle}>
                Your smart assistant for breaking down tough ideas into simple language.
            </Text>

            {/* Feature Cards */}
            <View style={styles.featuresContainer}>
                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>🧠</Text>
                    </View>
                    <Text style={styles.featureText}>Explain hard concepts</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📚</Text>
                    </View>
                    <Text style={styles.featureText}>Simplify complex paragraphs</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>💡</Text>
                    </View>
                    <Text style={styles.featureText}>Make technical info easy</Text>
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
        backgroundColor: isDark ? 'rgba(66, 133, 244, 0.15)' : '#E8F0FE',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.xl,
        marginBottom: spacing.lg,
    },
    lightbulbIcon: {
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
        backgroundColor: isDark ? 'rgba(66, 133, 244, 0.1)' : '#E8F0FE',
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

export default ExplainEmptyState;
