import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  ViewStyle,
  Platform,
} from 'react-native';
import { removeEmojis } from '../../utils/textUtils';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { moderateScale, scale } from '../../utils/responsive';

interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onAttachPress?: () => void;
  onVoicePress?: () => void;
  isListening?: boolean;
  onFocus?: () => void;
  placeholder?: string;
  style?: ViewStyle;
}

const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChangeText,
  onSend,
  onAttachPress,
  onVoicePress,
  isListening = false,
  onFocus,
  placeholder = 'Ask ChatGPT',
  style,
}) => {
  const handleTextChange = (text: string) => {
    onChangeText(removeEmojis(text));
  };

  return (
    <View style={[styles.container, style]}>
      {onAttachPress && (
        <TouchableOpacity
          style={styles.attachButton}
          onPress={onAttachPress}
          activeOpacity={0.7}
        >
          <FontAwesome name="plus" size={moderateScale(20)} color={colors.text.primary} />
        </TouchableOpacity>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.text.tertiary}
          value={value}
          onChangeText={handleTextChange}
          onFocus={onFocus}
          multiline
          maxLength={2000}
        />

        <View style={styles.actionsContainer}>
          {isListening ? (
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.warning, borderRadius: 16 }]}
              onPress={onVoicePress}
              activeOpacity={0.7}
            >
              <FontAwesome name="stop" size={moderateScale(14)} color={colors.white} />
            </TouchableOpacity>
          ) : value.trim().length > 0 ? (
            <TouchableOpacity
              style={styles.sendButton}
              onPress={onSend}
              activeOpacity={0.7}
            >
              <FontAwesome name="arrow-up" size={moderateScale(16)} color={colors.white} />
            </TouchableOpacity>
          ) : onVoicePress && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onVoicePress}
              activeOpacity={0.7}
            >
              <FontAwesome name="microphone" size={scale(18)} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.lg : spacing.md,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    alignItems: 'flex-end',
  },
  attachButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    alignItems: 'flex-end',
    minHeight: moderateScale(48),
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontFamily: typography.fontFamily.regular,
    paddingTop: Platform.OS === 'ios' ? spacing.sm : spacing.xs,
    paddingBottom: spacing.xs,
    maxHeight: moderateScale(100),
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: spacing.xs,
  },
  iconButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: colors.text.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChatInput;
