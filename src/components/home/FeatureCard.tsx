import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  GestureResponderEvent,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale, isTablet } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import { TrackedTouchableOpacity } from '../TrackedButtons';

export interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  onPress?: (event: GestureResponderEvent) => void;
  iconColor?: string;
  style?: ViewStyle;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  onPress,
  iconColor,
  style,
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  const finalIconColor = iconColor || themeColors.primary;

  // Generate a tracking name from the title
  // e.g., "Rewrite Text" -> "rewrite_text_card"
  const trackingName = title
    ? `${title.toLowerCase().replace(/\s+/g, '_')}_card`
    : 'feature_card';

  return (
    <TrackedTouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
      trackingName={trackingName}
      trackingContext="home_screen"
    >
      <View style={[styles.iconContainer, { backgroundColor: themeColors.background.secondary }]}>
        <FontAwesome name={icon} size={moderateScale(20)} color={finalIconColor} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </TrackedTouchableOpacity>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    backgroundColor: themeColors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: themeColors.shadow.dark,
    shadowOffset: {
      width: 0,
      height: moderateScale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(6),
    elevation: 3,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    marginBottom: spacing.xs / 2,
    fontFamily: typography.fontFamily.bold,
    lineHeight: typography.fontSize.sm * 1.3,
  },
  description: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.xs * 1.3,
  },
});

export default FeatureCard;
