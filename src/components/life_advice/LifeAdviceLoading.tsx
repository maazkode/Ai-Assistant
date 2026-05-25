import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const LifeAdviceLoading: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.loadingContainer}>
            <View style={styles.loadingBubble}>
                <Text style={styles.loadingText}>•••</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    loadingContainer: {
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    loadingBubble: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        borderTopLeftRadius: moderateScale(4),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    loadingText: {
        fontSize: moderateScale(14),
        color: themeColors.primary,
        fontFamily: typography.fontFamily.bold,
        letterSpacing: 2,
    },
});

export default LifeAdviceLoading;
