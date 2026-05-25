import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, borderRadius, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Language } from '../../types/languages';
import { useTheme } from '../../context/ThemeContext';

interface FeatureCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    styles: any;
    themeColors: any;
    isDark: boolean;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, styles, themeColors, isDark }) => (
    <View style={[
        styles.featureCard,
        {
            backgroundColor: themeColors.background.secondary,
            borderColor: themeColors.border.light
        }
    ]}>
        <View style={[
            styles.featureIconWrapper,
            { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : '#F8F9FA' }
        ]}>{icon}</View>
        <View style={styles.featureContent}>
            <View style={styles.featureTitleRow}>
                <Text style={[styles.featureTitle, { color: themeColors.text.primary }]}>{title}</Text>
            </View>
            <Text style={[styles.featureDescription, { color: themeColors.text.secondary }]}>{description}</Text>
        </View>
    </View>
);

interface TranslateEmptyStateProps {
    selectedFrom: Language;
    selectedTo: Language;
    onOpenPicker: (type: 'from' | 'to') => void;
    onSwap: () => void;
}

const TranslateEmptyState: React.FC<TranslateEmptyStateProps> = ({
    selectedFrom,
    selectedTo,
    onOpenPicker,
    onSwap,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.emptyStateContainer}>
            {/* Empty State Header */}
            <View style={styles.emptyStateHeader}>
                <View style={styles.emptyStateTitleRow}>
                    <Text style={styles.emptyStateTitle}>Translate Anything</Text>
                    <Text style={styles.emptyStateEmoji}>🌍</Text>
                </View>
                <Text style={styles.emptyStateSubtitle}>
                    Instantly understand or rewrite text in any language.
                </Text>
            </View>

            {/* Feature Cards */}
            <View style={styles.featuresContainer}>
                <FeatureCard
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                    icon={<Text style={styles.featureEmoji}>💭</Text>}
                    title="Text Translation"
                    description="Direct language-to-language conversion."
                />
                <FeatureCard
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                    icon={<Text style={styles.featureEmoji}>✏️</Text>}
                    title="Improve My Sentence"
                    description="Enhance grammar, style, and fluency."
                />
                <FeatureCard
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                    icon={<Text style={styles.featureEmoji}>📚</Text>}
                    title="Learn Meaning"
                    description="Get definitions and context."
                />
                <FeatureCard
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                    icon={<Text style={styles.featureEmoji}>🔄</Text>}
                    title="Compare Languages"
                    description="Side-by-side language analysis."
                />
            </View>

            {/* Language Selection Buttons */}
            <View style={styles.languageSelectorRow}>
                <TouchableOpacity
                    style={styles.languageZone}
                    onPress={() => onOpenPicker('from')}
                    activeOpacity={0.6}
                >
                    <Text style={styles.languageZoneFlag}>{selectedFrom.flag}</Text>
                    <Text style={styles.languageZoneText}>{selectedFrom.name}</Text>
                    <FontAwesome name="chevron-down" size={moderateScale(10)} color={themeColors.text.tertiary} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.swapIconContainer}
                    onPress={onSwap}
                    activeOpacity={0.8}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <FontAwesome name="right-left" size={moderateScale(14)} color={themeColors.primary} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.languageZone}
                    onPress={() => onOpenPicker('to')}
                    activeOpacity={0.6}
                >
                    <Text style={styles.languageZoneFlag}>{selectedTo.flag}</Text>
                    <Text style={styles.languageZoneText}>{selectedTo.name}</Text>
                    <FontAwesome name="chevron-down" size={moderateScale(10)} color={themeColors.text.tertiary} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyStateContainer: {
        flex: 1,
        paddingTop: spacing.xl,
    },
    emptyStateHeader: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    emptyStateTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.xs,
    },
    emptyStateTitle: {
        fontSize: moderateScale(26),
        fontWeight: 'bold',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    emptyStateEmoji: {
        fontSize: moderateScale(26),
    },
    emptyStateSubtitle: {
        fontSize: moderateScale(15),
        color: themeColors.text.secondary,
        textAlign: 'center',
        lineHeight: moderateScale(22),
        fontFamily: typography.fontFamily.regular,
    },
    featuresContainer: {
        gap: spacing.md,
        marginBottom: spacing.xl,
    },
    featureCard: {
        flexDirection: 'row',
        borderRadius: borderRadius.xl,
        padding: spacing.md,
        borderWidth: 1,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    featureIconWrapper: {
        width: moderateScale(45),
        height: moderateScale(45),
        borderRadius: moderateScale(22.5),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    featureEmoji: {
        fontSize: moderateScale(20),
    },
    featureContent: {
        flex: 1,
    },
    featureTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    featureTitle: {
        fontSize: moderateScale(15),
        fontWeight: '700',
        fontFamily: typography.fontFamily.bold,
    },
    featureDescription: {
        fontSize: moderateScale(13),
        fontFamily: typography.fontFamily.regular,
    },
    languageSelectorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: isDark ? themeColors.background.secondary : '#F8F9FA',
        borderRadius: borderRadius['2xl'],
        padding: spacing.sm,
        marginTop: spacing.sm,
    },
    languageZone: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.sm,
        gap: spacing.xs,
    },
    languageZoneFlag: {
        fontSize: moderateScale(16),
    },
    languageZoneText: {
        fontSize: moderateScale(14),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
    swapIconContainer: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: moderateScale(18),
        backgroundColor: themeColors.background.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: themeColors.border.light,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
});

export default TranslateEmptyState;
