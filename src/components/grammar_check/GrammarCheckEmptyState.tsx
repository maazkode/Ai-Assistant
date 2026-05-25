import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6'; // Assuming this is used locally, though not in the snippet directly. Wait, the snippet uses it in modes.
import { spacing, typography, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

export type WritingMode = 'general' | 'professional' | 'academic' | 'casual';

interface GrammarCheckEmptyStateProps {
    selectedMode: WritingMode;
    onModeChange: (mode: WritingMode) => void;
}

const GrammarCheckEmptyState: React.FC<GrammarCheckEmptyStateProps> = ({ selectedMode, onModeChange }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    const getModeConfig = (mode: WritingMode) => {
        switch (mode) {
            case 'general':
                return { icon: '👍', label: 'General Writing', color: '#FF9500' };
            case 'professional':
                return { icon: '📧', label: 'Professional Email', color: themeColors.primary };
            case 'academic':
                return { icon: '🎓', label: 'Academic Essay', color: '#5856D6' };
            case 'casual':
                return { icon: '💬', label: 'Casual Message', color: '#34C759' };
        }
    };

    return (
        <View style={styles.emptyStateContainer}>
            <View style={styles.headerContainer}>
                <View style={styles.imageContainer}>
                    <Image
                        source={require('../../../assets/images/grammar_book.png')}
                        style={styles.bookImage}
                        resizeMode="contain"
                    />
                </View>
                <Text style={styles.title}>Write with Confidence.</Text>
                <Text style={styles.subtitle}>Fix grammar, punctuation, and clarity in seconds.</Text>
            </View>

            <View style={styles.descriptionContainer}>
                <View style={styles.modesContainer}>
                    {(['general', 'professional', 'academic', 'casual'] as WritingMode[]).map((mode) => {
                        const config = getModeConfig(mode);
                        const isSelected = selectedMode === mode;
                        return (
                            <TouchableOpacity
                                key={mode}
                                style={[
                                    styles.modeButton,
                                    isSelected && styles.modeButtonSelected
                                ]}
                                onPress={() => onModeChange(mode)}
                            >
                                <Text style={styles.modeIcon}>{config.icon}</Text>
                                <Text style={[
                                    styles.modeLabel,
                                    isSelected && { color: config.color }
                                ]}>
                                    {config.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <Text style={styles.exampleText}>Example: "Check grammer for this paragraph."</Text>
                <Text style={styles.poweredBy}>Powered by AI Grammar Engine</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyStateContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    imageContainer: {
        marginBottom: spacing.lg,
    },
    bookImage: {
        width: moderateScale(160),
        height: moderateScale(120),
    },
    title: {
        fontSize: typography.fontSize['2xl'],
        fontFamily: typography.fontFamily.bold,
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        textAlign: 'center',
    },
    descriptionContainer: {
        width: '100%',
        alignItems: 'center',
    },
    modesContainer: {
        width: '100%',
        gap: spacing.sm,
        marginBottom: spacing.xl,
    },
    modeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.md,
        backgroundColor: themeColors.background.secondary,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    modeButtonSelected: {
        borderColor: themeColors.primary,
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : '#F0F9FF',
    },
    modeIcon: {
        fontSize: moderateScale(20),
    },
    modeLabel: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
    },
    exampleText: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.tertiary,
        marginBottom: spacing.xs,
        textAlign: 'center',
    },
    poweredBy: {
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.tertiary,
        textAlign: 'center',
    },
});

export default GrammarCheckEmptyState;
