import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface CodeHelperLoadingProps {
    selectedCategory: string;
}

const CodeHelperLoading: React.FC<CodeHelperLoadingProps> = ({ selectedCategory }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const loadingAnimation = useRef(new Animated.Value(1)).current;

    const getLoadingContent = () => {
        const categoryEmojis: Record<string, { emoji: string; message: string }> = {
            'Generate': { emoji: '✨', message: 'Generating code for you...' },
            'Fix': { emoji: '🔧', message: 'Fixing and debugging...' },
            'Explain': { emoji: '💡', message: 'Explaining the code...' },
        };

        return categoryEmojis[selectedCategory] || { emoji: '⚡', message: 'Processing your request...' };
    };

    useEffect(() => {
        const pulseAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(loadingAnimation, {
                    toValue: 1.2,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(loadingAnimation, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ])
        );
        pulseAnimation.start();
        return () => pulseAnimation.stop();
    }, [loadingAnimation]);

    const loadingContent = getLoadingContent();

    return (
        <View style={styles.messageContainer}>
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
                <Animated.Text
                    style={[
                        styles.loadingEmoji,
                        { transform: [{ scale: loadingAnimation }] }
                    ]}
                >
                    {loadingContent.emoji}
                </Animated.Text>
                <Text style={styles.loadingText}>{loadingContent.message}</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    messageContainer: {
        flexDirection: 'row',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.lg,
        alignItems: 'flex-start',
        maxWidth: '100%',
    },
    avatarContainer: {
        marginTop: spacing.xs,
        marginHorizontal: spacing.xs,
    },
    aiAvatar: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E3F2FD',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingBubble: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.secondary,
        paddingHorizontal: spacing.md,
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

export default CodeHelperLoading;
