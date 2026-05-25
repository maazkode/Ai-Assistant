import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const SummarizeEmptyState: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.emptyState}>
            {/* Icon with Circle Background */}
            <View style={styles.iconCircle}>
                <Text style={styles.icon}>📝</Text>
            </View>

            {/* Main Heading */}
            <Text style={styles.emptyTitle}>Summarize Text</Text>

            {/* Subtitle */}
            <Text style={styles.emptySubtitle}>
                Paste long text to get a concise summary and key points instantly.
            </Text>

            {/* Feature Cards */}
            <View style={styles.featuresContainer}>
                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📄</Text>
                    </View>
                    <Text style={styles.featureText}>Long Articles</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📧</Text>
                    </View>
                    <Text style={styles.featureText}>Emails & Messages</Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📋</Text>
                    </View>
                    <Text style={styles.featureText}>Meeting Notes</Text>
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
        backgroundColor: isDark ? 'rgba(14, 165, 233, 0.15)' : '#E0F2FE',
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
        backgroundColor: isDark ? 'rgba(14, 165, 233, 0.2)' : '#E0F2FE',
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

export default SummarizeEmptyState;
