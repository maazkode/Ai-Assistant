import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale, isTablet } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import MarkdownRenderer from './MarkdownRenderer';
import TypingLoader from './TypingLoader';


export interface MessageBubbleProps {
  message: string;
  isUser: boolean;
  timestamp?: string;
  style?: ViewStyle;
  userBubbleColor?: string;
  aiBubbleColor?: string;
  userAvatarColor?: string;
  bubbleStyle?: ViewStyle;
  userTextColor?: string;
  aiTextColor?: string;
  isLoading?: boolean;
  children?: React.ReactNode;
}


const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isUser,
  timestamp,
  style,
  userBubbleColor,
  aiBubbleColor,
  userAvatarColor,
  bubbleStyle,
  userTextColor,
  aiTextColor,
  isLoading,
  children,
}) => {


  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <View style={[
      styles.container,
      isUser ? styles.userContainer : styles.aiContainer,
      style
    ]}>

      {/* Avatar for AI messages (left side) */}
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

      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.aiBubble,
        isUser && userBubbleColor ? { backgroundColor: userBubbleColor } : null,
        !isUser && aiBubbleColor ? { backgroundColor: aiBubbleColor } : null,
        bubbleStyle,
      ]}>
        {isLoading ? (
          <TypingLoader />
        ) : children ? (
          children
        ) : !isUser ? (
          <MarkdownRenderer content={message} isUser={isUser} textColor={aiTextColor} />
        ) : (
          <Text style={[
            styles.message,
            styles.userMessage,
            userTextColor ? { color: userTextColor } : null
          ]}>
            {message}
          </Text>
        )}


        {timestamp && (
          <Text style={[styles.timestamp, isUser && styles.userTimestamp]}>
            {timestamp}
          </Text>
        )}
      </View>

      {/* Avatar for User messages (right side) */}
      {isUser && (
        <View style={styles.avatarContainer}>
          <View style={[styles.userAvatar, userAvatarColor ? { backgroundColor: userAvatarColor } : null]}>
            <FontAwesome
              name="user"
              size={moderateScale(16)}
              color="#FFFFFF"
            />
          </View>
        </View>
      )}
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-start',
    width: '100%',
  },
  userContainer: {
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    maxWidth: isTablet() ? '75%' : '80%',
  },
  aiContainer: {
    justifyContent: 'flex-start',
    marginRight: 'auto',
    maxWidth: isTablet() ? '75%' : '80%',
  },

  avatarContainer: {
    marginTop: spacing.xs,
    marginHorizontal: spacing.xs,
  },
  aiAvatar: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: themeColors.background.tertiary,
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
  bubble: {
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    maxWidth: '100%',
    // flex: 1,
  },
  aiBubble: {
    backgroundColor: themeColors.background.secondary,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
  },

  // aiBubble: {
  //   backgroundColor: themeColors.background.secondary,
  //   alignSelf: 'flex-start',
  //   paddingHorizontal: spacing.lg,
  //   paddingVertical: spacing.base,
  //   maxWidth: isTablet() ? '75%' : '80%', // ✅ match user bubble behavior
  // },
  userBubble: {
    backgroundColor: themeColors.primary,
    alignSelf: 'flex-end',
    // maxWidth: '100%',
  },
  message: {
    fontSize: typography.fontSize.base,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
    fontFamily: typography.fontFamily.regular,
  },
  aiMessage: {
    color: themeColors.text.primary,
  },
  userMessage: {
    color: themeColors.white,
  },
  timestamp: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.tertiary,
    marginTop: spacing.xs,
    fontFamily: typography.fontFamily.regular,
  },
  userTimestamp: {
    color: themeColors.white,
    opacity: 0.8,
  },
});

export default MessageBubble;
