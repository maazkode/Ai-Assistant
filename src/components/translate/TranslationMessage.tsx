import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { showSuccessModal } from '../../utils/errorHandler';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import Clipboard from '@react-native-clipboard/clipboard';
import { spacing, borderRadius, typography } from '../../theme';
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from '../../utils/responsive';
import { Message } from '../../types/chat';

interface TranslationMessageProps {
    message: Message;
}

const TranslationMessage: React.FC<TranslationMessageProps> = ({ message }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    const handleCopy = () => {
        Clipboard.setString(message.text);
        showSuccessModal('Copied!', 'Translation copied to clipboard');
    };

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.messageBubble,
                    message.isUser ? styles.userBubble : styles.translationBubble,
                ]}
            >
                <Text style={message.isUser ? styles.userText : styles.translationText}>
                    {message.text}
                </Text>
            </View>

            {/* Translation Options - Show below translated messages */}
            {!message.isUser && (
                <View style={styles.translationOptions}>
                    <TouchableOpacity
                        style={styles.translationOptionIcon}
                        activeOpacity={0.7}
                        onPress={handleCopy}
                    >
                        <FontAwesome name="copy" size={moderateScale(16)} color="#9CA3AF" />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    messageBubble: {
        maxWidth: '85%',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: borderRadius['2xl'],
    },
    userBubble: {
        backgroundColor: themeColors.primary,
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    translationBubble: {
        backgroundColor: themeColors.background.secondary,
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    userText: {
        color: '#FFFFFF',
        fontSize: moderateScale(15),
        lineHeight: moderateScale(22),
        fontFamily: typography.fontFamily.regular,
    },
    translationText: {
        color: themeColors.text.primary,
        fontSize: moderateScale(15),
        lineHeight: moderateScale(22),
        fontFamily: typography.fontFamily.regular,
    },
    translationOptions: {
        flexDirection: 'row',
        marginTop: spacing.xs,
        gap: spacing.md,
    },
    translationOptionIcon: {
        padding: spacing.xs,

    },
});

export default TranslationMessage;
