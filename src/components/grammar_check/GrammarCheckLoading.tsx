import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

const GrammarCheckLoading: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={themeColors.primary} />
            <Text style={styles.loadingText}>Checking grammar...</Text>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
    },
    loadingText: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
    },
});

export default GrammarCheckLoading;
