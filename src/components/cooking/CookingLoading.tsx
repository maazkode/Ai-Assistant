import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const CookingLoading: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.loadingContainer}>
            <View style={styles.avatarContainer}>
                <View style={styles.aiAvatar}>
                    <FontAwesome
                        name="robot"
                        size={moderateScale(16)}
                        color={themeColors.primary}
                    />
                </View>
            </View>
            <View style={styles.loadingBubble}>
                <Text style={styles.loadingEmoji}>👨‍🍳</Text>
                <Text style={styles.loadingText}>Cooking up your answer...</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    loadingContainer: {
        flexDirection: 'row',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.xs,
        alignItems: 'flex-start',
    },
    avatarContainer: {
        marginTop: spacing.md,
        marginHorizontal: spacing.xs,
    },
    aiAvatar: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E3F2FD',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingBubble: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.secondary,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
    },
    loadingEmoji: {
        fontSize: moderateScale(20),
    },
    loadingText: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.secondary,
        fontStyle: 'italic',
    },
});

export default CookingLoading;
