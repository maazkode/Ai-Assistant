import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import type { Message } from '../../types/chat';

interface RewriteMessageProps {
    message: Message;
    onCopy: (text: string) => void;
}

const RewriteMessage: React.FC<RewriteMessageProps> = ({ message, onCopy }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    if (message.isUser) {
        return (
            <View style={styles.messageWrapper}>
                {/* You Label */}
                <Text style={styles.userLabel}>You</Text>

                {/* Message Row */}
                <View style={[styles.messageRow, styles.userMessageRow]}>
                    {/* Message Bubble */}
                    <View style={styles.userBubble}>
                        <Text style={styles.userMessageText}>{message.text}</Text>
                    </View>

                    {/* User Avatar */}
                    <View style={styles.userAvatarContainer}>
                        <View style={styles.userAvatar}>
                            <Text style={styles.userAvatarText}>U</Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.messageWrapper}>
            {/* AI Assistant Label */}
            <Text style={styles.aiLabel}>AI Assistant</Text>

            {/* Message Row */}
            <View style={styles.messageRow}>
                {/* AI Avatar */}
                <View style={styles.aiAvatarContainer}>
                    <View style={styles.aiAvatar}>
                        <FontAwesome
                            name="robot"
                            size={moderateScale(18)}
                            color={themeColors.primary}
                        />
                    </View>
                </View>

                {/* Message Bubble - Improved Text Card */}
                <View style={styles.improvedTextCard}>
                    {/* Card Header */}
                    <View style={styles.cardHeader}>
                        <Text style={styles.improvedTextTitle}>Improved Text</Text>
                        <TouchableOpacity
                            onPress={() => onCopy(message.text)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <FontAwesome
                                name="copy"
                                size={moderateScale(16)}
                                color={themeColors.text.primary}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Card Content */}
                    <Text style={styles.improvedTextContent}>{message.text}</Text>
                </View>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    messageWrapper: {
        marginBottom: spacing.lg,
    },
    aiLabel: {
        fontSize: scaleFont(12),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        marginBottom: spacing.xs,
        marginLeft: moderateScale(48),
    },
    userLabel: {
        fontSize: scaleFont(12),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        marginBottom: spacing.xs,
        alignSelf: 'flex-end',
        marginRight: moderateScale(48),
    },
    messageRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    userMessageRow: {
        justifyContent: 'flex-end',
    },
    aiAvatarContainer: {
        marginRight: spacing.sm,
    },
    aiAvatar: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: moderateScale(18),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E3F2FD',
        alignItems: 'center',
        justifyContent: 'center',
    },
    userAvatarContainer: {
        marginLeft: spacing.sm,
    },
    userAvatar: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: moderateScale(18),
        backgroundColor: '#FF9500',
        alignItems: 'center',
        justifyContent: 'center',
    },
    userAvatarText: {
        fontSize: scaleFont(16),
        fontFamily: typography.fontFamily.bold,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    improvedTextCard: {
        flex: 1,
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(12),
        padding: spacing.md,
        maxWidth: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
        paddingBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    improvedTextTitle: {
        fontSize: scaleFont(14),
        fontFamily: typography.fontFamily.bold,
        color: themeColors.text.primary,
        fontWeight: 'bold',
    },
    improvedTextContent: {
        fontSize: scaleFont(14),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.primary,
        lineHeight: scaleFont(20),
    },
    userBubble: {
        flex: 1,
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#E3F2FD',
        borderRadius: moderateScale(12),
        padding: spacing.md,
        maxWidth: '85%',
    },
    userMessageText: {
        fontSize: scaleFont(14),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.primary,
        lineHeight: scaleFont(20),
    },
});

export default RewriteMessage;
