import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  GestureResponderEvent,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

export interface SearchHistoryCardProps {
  icon: string;
  title: string;
  category: string;
  timestamp: string;
  preview: string;
  onPress?: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
}

const SearchHistoryCard: React.FC<SearchHistoryCardProps> = ({
  icon,
  title,
  category,
  timestamp,
  preview,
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
        <FontAwesome name={icon} size={moderateScale(22)} color={themeColors.primary} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.timestamp}>{timestamp}</Text>
        </View>

        {/* <Text style={styles.category}>{category}</Text> */}

        <Text style={styles.preview} numberOfLines={1}>
          {preview}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: themeColors.background.secondary,
    borderRadius: borderRadius.xl,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    shadowColor: themeColors.shadow.dark,
    shadowOffset: {
      width: 0,
      height: moderateScale(2),
    },
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(8),
    elevation: 2,
    height: moderateScale(68),
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  iconContainer: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: borderRadius.lg,
    backgroundColor: themeColors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginRight: spacing.sm,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs / 2,
  },
  title: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semiBold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.semiBold,
    marginRight: spacing.xs,
  },
  timestamp: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.tertiary,
    fontFamily: typography.fontFamily.regular,
  },
  category: {
    fontSize: typography.fontSize.sm,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
  },
  preview: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.xs * typography.lineHeight.normal,
  },
});

export default SearchHistoryCard;
