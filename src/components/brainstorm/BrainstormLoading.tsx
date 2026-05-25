import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const BrainstormLoading: React.FC = () => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.container}>
            <View style={styles.bubble}>
                <Text style={styles.emoji}>💡</Text>
                <Text style={styles.text}>Brainstorming ideas...</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    container: {
        paddingHorizontal: spacing.base,
        marginBottom: spacing.md,
    },
    bubble: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: 20,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.sm,
    },
    emoji: {
        fontSize: moderateScale(20),
    },
    text: {
        fontSize: typography.fontSize.base,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.medium,
        fontStyle: 'italic',
    },
});

export default BrainstormLoading;
