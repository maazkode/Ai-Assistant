import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import type { Message } from '../../types/chat';

interface GrammarCheckMessageProps {
    message: Message;
}

const GrammarCheckMessage: React.FC<GrammarCheckMessageProps> = ({ message }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const isUser = message.isUser;

    return (
        <View style={styles.messageContainer}>
            {/* AI Assistant Label */}
            {!isUser && (
                <Text style={styles.aiLabel}>AI Assistant</Text>
            )}

            {/* Message Bubble with Avatar */}
            <View style={[styles.messageRow, isUser && styles.userMessageRow]}>
                {/* Avatar for AI */}
                {!isUser && (
                    <View style={styles.avatarContainer}>
                        <View style={styles.aiAvatar}>
                            <FontAwesome
                                name="robot"
                                size={moderateScale(16)}
                                color={themeColors.primary}
                            />
                        </View>
                    </View>
                )}

                {/* Message Content */}
                <View style={[
                    styles.messageBubble,
                    isUser ? styles.userBubble : styles.aiBubble,
                ]}>
                    <Text style={[styles.messageText, isUser && styles.userMessageText]}>
                        {message.text}
                    </Text>

                    {/* User Label */}
                    {isUser && (
                        <Text style={styles.userLabel}>You</Text>
                    )}
                </View>

                {/* Avatar for User */}
                {isUser && (
                    <View style={styles.avatarContainer}>
                        <View style={styles.userAvatar}>
                            <FontAwesome
                                name="user"
                                size={moderateScale(16)}
                                color="#FFFFFF"
                            />
                        </View>
                    </View>
                )}
            </View>

            {/* Corrected Text Section (for AI messages with corrections) */}
            {!isUser && message.corrections && message.corrections.length > 0 && (
                <View style={styles.correctedSection}>
                    <Text style={styles.correctedTitle}>Corrected Text</Text>
                    <View style={styles.correctedCard}>
                        <Text style={styles.correctedText}>{message.text}</Text>
                    </View>

                    {/* Explanation Section */}
                    <View style={styles.explanationSection}>
                        <Text style={styles.explanationTitle}>Explanation</Text>
                        <View style={styles.explanationList}>
                            {message.corrections.map((correction: any, index: number) => (
                                <View key={index} style={styles.explanationItem}>
                                    <Text style={styles.bulletPoint}>•</Text>
                                    <View style={styles.explanationContent}>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.explanationBold}>"{correction.original}"</Text>
                                            {' to '}
                                            <Text style={styles.explanationBold}>"{correction.corrected}"</Text>
                                            : {correction.type}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    messageContainer: {
        marginBottom: spacing.md,
    },
    aiLabel: {
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.tertiary,
        marginBottom: spacing.xs,
        marginLeft: moderateScale(44),
    },
    messageRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
    },
    userMessageRow: {
        justifyContent: 'flex-end',
    },
    avatarContainer: {
        marginTop: spacing.xs,
    },
    aiAvatar: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : themeColors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    userAvatar: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        backgroundColor: themeColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messageBubble: {
        maxWidth: '75%',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
    },
    userBubble: {
        backgroundColor: themeColors.primary,
    },
    aiBubble: {
        backgroundColor: themeColors.background.secondary,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    messageText: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.primary,
        lineHeight: typography.fontSize.base * 1.5,
    },
    userMessageText: {
        color: themeColors.white,
    },
    userLabel: {
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.regular,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: spacing.xs,
        textAlign: 'right',
    },
    correctedSection: {
        marginLeft: moderateScale(44),
        marginTop: spacing.sm,
    },
    correctedTitle: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
    },
    correctedCard: {
        backgroundColor: themeColors.background.secondary,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
        shadowColor: themeColors.shadow.dark,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    correctedText: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.primary,
        lineHeight: typography.fontSize.base * 1.5,
    },
    explanationSection: {
        marginTop: spacing.sm,
    },
    explanationTitle: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
    },
    explanationList: {
        borderLeftWidth: 3,
        borderLeftColor: themeColors.primary,
        paddingLeft: spacing.md,
    },
    explanationItem: {
        flexDirection: 'row',
        marginBottom: spacing.sm,
    },
    bulletPoint: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
        marginRight: spacing.xs,
        width: moderateScale(16),
    },
    explanationContent: {
        flex: 1,
    },
    explanationText: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        lineHeight: typography.fontSize.sm * 1.5,
    },
    explanationBold: {
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
    },
});

export default GrammarCheckMessage;
