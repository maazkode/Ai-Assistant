import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const QuickAnswerLoading: React.FC = () => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={themeColors.primary} />
            <Text style={styles.loadingText}>Finding answer...</Text>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        gap: spacing.sm,
    },
    loadingText: {
        fontSize: moderateScale(14),
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
    },
});

export default QuickAnswerLoading;
