import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

export type ToneOption = 'professional' | 'friendly' | 'simple' | 'academic';

interface RewriteEmptyStateProps {
    selectedTone: ToneOption;
    onToneChange: (tone: ToneOption) => void;
}

const RewriteEmptyState: React.FC<RewriteEmptyStateProps> = ({ selectedTone, onToneChange }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.emptyStateContainer}>
            <View style={styles.scrollContent}>
                {/* Large Circular Icon */}
                <View style={styles.mainIconContainer}>
                    <View style={styles.mainIconCircle}>
                        {/* Three horizontal lines representing text */}
                        <View style={styles.textLinesContainer}>
                            <View style={styles.textLine} />
                            <View style={styles.textLine} />
                            <View style={styles.textLine} />
                        </View>
                        {/* Pencil icon */}
                        <View style={styles.pencilIconContainer}>
                            <FontAwesome
                                name="pencil"
                                size={scale(14)}
                                color="#3B82F6"
                            />
                        </View>
                    </View>
                </View>

                {/* Title and Subtitle */}
                <Text style={styles.mainTitle}>Let's polish your words!</Text>
                <Text style={styles.mainSubtitle}>Your personal text-improving assistant.</Text>

                {/* Feature Cards */}
                <View style={styles.featuresContainer}>
                    <View style={styles.featureCard}>
                        <View style={styles.featureIconContainer}>
                            <Text style={styles.featherEmoji}>✍️</Text>
                        </View>
                        <Text style={styles.featureText}>Improve clarity and flow.</Text>
                    </View>

                    <View style={styles.featureCard}>
                        <View style={styles.featureIconContainer}>
                            <FontAwesome
                                name="puzzle-piece"
                                size={scale(18)}
                                color="#10B981"
                            />
                        </View>
                        <Text style={styles.featureText}>Fix grammar and tone.</Text>
                    </View>

                    <View style={styles.featureCard}>
                        <View style={styles.featureIconContainer}>
                            <FontAwesome
                                name="lightbulb"
                                size={scale(18)}
                                color="#FBBF24"
                            />
                        </View>
                        <Text style={styles.featureText}>Make writing sound natural.</Text>
                    </View>
                </View>

                {/* Quick Tips Section */}
                <View style={styles.quickTipsContainer}>
                    <View style={styles.quickTipsDivider}>
                        <View style={styles.dividerLine} />
                        <View style={styles.dividerIcon}>
                            <Text style={styles.sunburstIcon}>☀️Quick Tips</Text>
                        </View>
                        <View style={styles.dividerLine} />
                    </View>
                    <Text style={styles.quickTipsText}>
                        Try pasting text from an email, a report, or even a social media post to see the magic happen.
                    </Text>
                </View>

                {/* Tone Options */}
                <View style={styles.toneOptionsContainer}>
                    <View style={styles.toneOptionsHeader}>
                        <FontAwesome
                            name="circle-check"
                            size={moderateScale(14)}
                            color="#10B981"
                        />
                        <Text style={styles.toneOptionsTitle}>Tone Options</Text>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.toneButtonsContainer}
                    >
                        {(['professional', 'friendly', 'simple', 'academic'] as ToneOption[]).map((tone) => (
                            <TouchableOpacity
                                key={tone}
                                style={[
                                    styles.toneButton,
                                    selectedTone === tone && styles.toneButtonSelected,
                                ]}
                                onPress={() => onToneChange(tone)}
                            >
                                <Text
                                    style={[
                                        styles.toneButtonText,
                                        selectedTone === tone && styles.toneButtonTextSelected,
                                    ]}
                                >
                                    {tone.charAt(0).toUpperCase() + tone.slice(1)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyStateContainer: {
        width: '100%',
        minHeight: '100%',
        backgroundColor: themeColors.background.primary,
    },
    scrollContent: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    // Main Icon
    mainIconContainer: {
        alignItems: 'center',
        marginBottom: moderateScale(10),
    },
    mainIconCircle: {
        width: scale(85),
        height: scale(85),
        borderRadius: scale(42.5),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E0F2FE',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    textLinesContainer: {
        position: 'absolute',
        left: scale(17),
        top: scale(25),
        gap: moderateScale(4),
    },
    textLine: {
        width: scale(24),
        height: moderateScale(2.5),
        backgroundColor: isDark ? themeColors.primary : '#3B82F6',
        borderRadius: moderateScale(1.5),
    },
    pencilIconContainer: {
        position: 'absolute',
        right: scale(15),
        top: scale(30),
        width: scale(20),
        height: scale(20),
        borderRadius: scale(10),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.25)' : '#DBEAFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mainTitle: {
        fontSize: scaleFont(24),
        fontFamily: typography.fontFamily.bold,
        fontWeight: 'bold',
        color: themeColors.text.primary,
        marginBottom: moderateScale(4),
        textAlign: 'center',
    },
    mainSubtitle: {
        fontSize: scaleFont(16),
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.secondary,
        textAlign: 'center',
        marginBottom: moderateScale(24),
    },
    featuresContainer: {
        width: '100%',
        gap: moderateScale(12),
        marginBottom: moderateScale(24),
    },
    featureCard: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.secondary,
        padding: moderateScale(12),
        borderRadius: moderateScale(12),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    featureIconContainer: {
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        backgroundColor: themeColors.background.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: moderateScale(12),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    featherEmoji: {
        fontSize: scaleFont(16),
    },
    featureText: {
        fontSize: scaleFont(14),
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.primary,
    },
    quickTipsContainer: {
        width: '100%',
        marginBottom: moderateScale(24),
    },
    quickTipsDivider: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginBottom: moderateScale(12),
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: themeColors.border.light,
    },
    dividerIcon: {
        paddingHorizontal: moderateScale(8),
    },
    sunburstIcon: {
        fontSize: scaleFont(12),
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.tertiary,
    },
    quickTipsText: {
        fontSize: scaleFont(14),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        textAlign: 'center',
        lineHeight: scaleFont(20),
    },
    toneOptionsContainer: {
        marginTop: spacing.md,
        width: '100%',
    },
    toneOptionsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.sm,
    },
    toneOptionsTitle: {
        fontSize: scaleFont(13),
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
        fontWeight: '600',
    },
    toneButtonsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
        paddingRight: spacing.md,
        height: moderateScale(35),
    },
    toneButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: moderateScale(20),
        backgroundColor: themeColors.background.secondary,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    toneButtonSelected: {
        backgroundColor: themeColors.primary,
        borderColor: themeColors.primary,
    },
    toneButtonText: {
        fontSize: scaleFont(13),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
    },
    toneButtonTextSelected: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
});

export default RewriteEmptyState;
