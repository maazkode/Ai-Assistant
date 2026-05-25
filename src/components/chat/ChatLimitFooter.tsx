import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import { CHAT_LIMIT_MESSAGE } from '../../utils/chatLimit';

interface ChatLimitFooterProps {
    onNewChat: () => void;
}

const ChatLimitFooter: React.FC<ChatLimitFooterProps> = ({ onNewChat }) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.limitContainer}>
            <Text style={styles.limitText}>{CHAT_LIMIT_MESSAGE}</Text>
            <TouchableOpacity
                style={styles.newChatButton}
                onPress={onNewChat}
                activeOpacity={0.8}
            >
                <FontAwesome name="plus" size={moderateScale(16)} color={themeColors.white} style={{ marginRight: 8 }} />
                <Text style={styles.newChatButtonText}>Start New Chat</Text>
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    limitContainer: {
        padding: spacing.lg,
        backgroundColor: themeColors.background.secondary,
        borderTopWidth: 1,
        borderTopColor: themeColors.border.light,
        alignItems: 'center',
    },
    limitText: {
        fontSize: moderateScale(14),
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    newChatButton: {
        backgroundColor: themeColors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: moderateScale(12),
        width: '100%',
    },
    newChatButtonText: {
        color: themeColors.white,
        fontSize: moderateScale(16),
        fontFamily: typography.fontFamily.semiBold,
    },
});

export default ChatLimitFooter;
