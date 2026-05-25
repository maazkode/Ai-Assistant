import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { typography, spacing } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

interface SectionHeaderProps {
  title: string;
  style?: ViewStyle;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, style }) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    // marginBottom: spacing.base,
  },
  title: {
    fontSize: spacing.lg,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
  },
});

export default SectionHeader;
