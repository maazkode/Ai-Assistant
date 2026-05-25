import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface BrainstormEmptyStateProps {
    onSuggestionPress: (suggestion: string) => void;
    suggestions?: string[];
}

const BrainstormEmptyState: React.FC<BrainstormEmptyStateProps> = ({
    onSuggestionPress,
    suggestions = [
        'Help me name my new podcast',
        'Suggest marketing ideas for a coffee shop',
        'App ideas for personal productivity',
    ]
}) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>✨</Text>
            <Text style={styles.title}>Ready to brainstorm?</Text>
            <Text style={styles.subtitle}>
                Get started by typing an idea seed or tap one of the suggestions below
            </Text>

            <View style={styles.suggestionsContainer}>
                {suggestions.map((suggestion: string, index: number) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.chip}
                        onPress={() => onSuggestionPress(suggestion)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.chipText}>{suggestion}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: moderateScale(60),
    },
    emoji: {
        fontSize: moderateScale(64),
        marginBottom: spacing.lg,
    },
    title: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        textAlign: 'center',
        marginBottom: spacing.sm,
        fontFamily: typography.fontFamily.bold,
    },
    subtitle: {
        fontSize: typography.fontSize.base,
        color: themeColors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        paddingHorizontal: spacing.lg,
        fontFamily: typography.fontFamily.regular,
    },
    suggestionsContainer: {
        width: '100%',
        gap: spacing.sm,
    },
    chip: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: 15,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    chipText: {
        fontSize: typography.fontSize.base,
        color: themeColors.text.primary,
        fontWeight: typography.fontWeight.medium,
        fontFamily: typography.fontFamily.medium,
        textAlign: 'center',
    },
});

export default BrainstormEmptyState;
