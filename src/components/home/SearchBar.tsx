import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextInputProps,
  TouchableOpacity,
  Text,
} from 'react-native';
import { removeEmojis } from '../../utils/textUtils';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface SearchBarProps extends TextInputProps {
  onVoicePress?: () => void;
  onCameraPress?: () => void;
  containerStyle?: ViewStyle;
  editable?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onVoicePress,
  onCameraPress,
  containerStyle,
  editable = true,
  onChangeText,
  ...textInputProps
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  const handleTextChange = (text: string) => {
    if (onChangeText) {
      onChangeText(removeEmojis(text));
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        style={styles.input}
        placeholder="Search prompts across all features"
        placeholderTextColor={themeColors.text.tertiary}
        editable={editable}
        onChangeText={handleTextChange}
        {...textInputProps}
      />
      <View style={styles.iconContainer}>
        {onVoicePress && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onVoicePress}
            activeOpacity={0.7}
          >
            <FontAwesome name="microphone" size={moderateScale(18)} color={themeColors.text.secondary} />
          </TouchableOpacity>
        )}
        {onCameraPress && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onCameraPress}
            activeOpacity={0.7}
          >
            <FontAwesome name="camera" size={moderateScale(18)} color={themeColors.text.secondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.isDark ? themeColors.background.secondary : '#e8e8e8a9',
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    marginTop: moderateScale(20),
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.regular,
    paddingVertical: spacing.sm,
  },
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SearchBar;
