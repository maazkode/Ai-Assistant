import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface MessageActionsProps {
  onCopy?: () => void;
}

const MessageActions: React.FC<MessageActionsProps> = ({
  onCopy,
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <View style={styles.container}>
      {onCopy && (
        <TouchableOpacity style={styles.button} onPress={onCopy} activeOpacity={0.7}>
          <FontAwesome name="copy" size={moderateScale(16)} color={themeColors.text.secondary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  button: {
    width: moderateScale(36),
    height: moderateScale(36),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(18),
    backgroundColor: themeColors.background.secondary,
  },
});

export default MessageActions;
