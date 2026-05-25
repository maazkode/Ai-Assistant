import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  GestureResponderEvent,
  View,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale, isTablet } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

export interface SuggestionCardProps {
  icon: string;
  title: string;
  onPress?: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({
  icon,
  title,
  onPress,
  style,
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <FontAwesome name={icon} size={moderateScale(24)} color={themeColors.primary} />
      </View>
      <Text style={styles.title} numberOfLines={3}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    backgroundColor: themeColors.background.secondary,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginRight: spacing.md,
    width: isTablet() ? moderateScale(220) : moderateScale(180),
    minHeight: moderateScale(120),
    justifyContent: 'center',
    shadowColor: themeColors.shadow.dark,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
    shadowOffset: {
      width: 0,
      height: moderateScale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    elevation: 3,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.medium,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
});

export default SuggestionCard;
