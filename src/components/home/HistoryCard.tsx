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
import type { ConversationType } from '../../services/chatStorage.service';
import { getIconForConversation } from '../../utils/historyUtils';

export interface HistoryCardProps {
  title: string;
  timestamp: string;
  gradient: string[];
  conversationType?: ConversationType;
  preview?: string;
  onPress?: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
}

const HistoryCard: React.FC<HistoryCardProps> = ({
  title,
  timestamp,
  gradient,
  conversationType = 'simple',
  preview,
  onPress,
  style,
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  // Get icon based on conversation type using shared utility
  const iconName = getIconForConversation(conversationType ?? 'simple', title, preview);
  const accentColor = gradient[1] || themeColors.primary;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {/* Icon with accent color background */}
        <View style={[styles.iconContainer, { backgroundColor: accentColor }]}>
          <FontAwesome
            name={iconName}
            size={moderateScale(18)}
            color={themeColors.white}
          />
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        {/* Preview text from AI response */}
        {preview && (
          <Text style={styles.preview} numberOfLines={2}>
            {preview}
          </Text>
        )}

        {/* Timestamp */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <FontAwesome
              name="clock"
              size={moderateScale(12)}
              color={themeColors.text.tertiary}
              style={styles.timestampIcon}
            />
            <Text style={styles.timestamp} numberOfLines={1}>
              {timestamp}
            </Text>
          </View>
          <View style={[styles.dot, { backgroundColor: accentColor }]} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    backgroundColor: themeColors.background.secondary,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    marginRight: spacing.md,
    width: isTablet() ? moderateScale(200) : moderateScale(180),
    borderWidth: 1,
    borderColor: themeColors.border.light,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
  },
  content: {
    padding: spacing.md,
    height: moderateScale(165),
    justifyContent: 'flex-start',
  },
  iconContainer: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: themeColors.text.primary,
    marginBottom: spacing.xs,
    fontFamily: typography.fontFamily.medium,
    lineHeight: typography.fontSize.base * 1.3,
  },
  preview: {
    fontSize: typography.fontSize.sm,
    color: themeColors.text.tertiary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.sm * 1.4,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: spacing.sm,
  },
  timestampIcon: {
    marginRight: spacing.xs,
  },
  timestamp: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.tertiary,
    fontFamily: typography.fontFamily.regular,
  },
  dot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
  },
});

export default HistoryCard;
