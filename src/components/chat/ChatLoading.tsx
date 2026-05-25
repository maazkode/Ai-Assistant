import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const ChatLoading: React.FC = () => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);
    const typingAnimation = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const pulseAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(typingAnimation, {
                    toValue: 1.2,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(typingAnimation, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ])
        );
        pulseAnimation.start();
        return () => pulseAnimation.stop();
    }, [typingAnimation]);

    return (
        <View style={styles.typingContainer}>
            <View style={styles.typingAvatarContainer}>
                <Animated.View
                    style={[
                        styles.typingAvatar,
                        { transform: [{ scale: typingAnimation }] }
                    ]}
                >
                    <FontAwesome
                        name="robot"
                        size={moderateScale(16)}
                        color={themeColors.primary}
                    />
                </Animated.View>
            </View>
            <View style={styles.typingBubble}>
                <Text style={styles.typingText}>AI is thinking...</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    typingContainer: {
        paddingHorizontal: spacing.base,
        marginBottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    typingAvatarContainer: {
        marginTop: spacing.xs,
        marginRight: spacing.xs,
    },
    typingAvatar: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        backgroundColor: themeColors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    typingBubble: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.base,
        alignSelf: 'flex-start',
    },
    typingText: {
        fontSize: typography.fontSize.base,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        fontStyle: 'italic',
    },
});

export default ChatLoading;
