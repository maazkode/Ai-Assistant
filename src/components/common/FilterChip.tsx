import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  GestureResponderEvent,
} from 'react-native';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

export interface FilterChipProps {
  label: string;
  isSelected?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
}

const FilterChip: React.FC<FilterChipProps> = ({
  label,
  isSelected = false,
  onPress,
  style,
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selectedContainer,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.label, isSelected && styles.selectedLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: moderateScale(6),
    borderRadius: borderRadius.full,
    backgroundColor: themeColors.background.secondary,
    borderWidth: 1,
    borderColor: themeColors.border.light,
    marginRight: spacing.sm,
  },
  selectedContainer: {
    backgroundColor: themeColors.primary,
    borderColor: themeColors.primary,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.medium,
  },
  selectedLabel: {
    color: themeColors.white,
    fontWeight: typography.fontWeight.semiBold,
  },
});

export default FilterChip;
