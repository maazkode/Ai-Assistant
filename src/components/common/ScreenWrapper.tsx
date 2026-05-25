import React from 'react';
import { StyleSheet, StatusBar, StatusBarStyle, ViewStyle } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { SAFE_AREA_EDGES, STATUS_BAR_CONFIG } from '../../utils/safeArea';
import { colors } from '../../theme';

interface ScreenWrapperProps {
  children: React.ReactNode;
  edges?: Edge[];
  statusBarStyle?: 'light' | 'dark';
  backgroundColor?: string;
  style?: ViewStyle;
}

/**
 * ScreenWrapper Component
 * 
 * A reusable wrapper for all screens that handles:
 * - Safe area insets for iOS and Android 16+ edge-to-edge
 * - Status bar configuration
 * - Consistent background colors
 * 
 * Usage:
 * ```tsx
 * <ScreenWrapper edges={SAFE_AREA_EDGES.VERTICAL} statusBarStyle="dark">
 *   <View>Your screen content</View>
 * </ScreenWrapper>
 * ```
 * 
 * @param edges - Safe area edges to respect (default: VERTICAL)
 * @param statusBarStyle - Status bar style: 'light' or 'dark' (default: 'dark')
 * @param backgroundColor - Background color (default: colors.background.primary)
 * @param style - Additional styles
 */
const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  edges = SAFE_AREA_EDGES.VERTICAL,
  statusBarStyle = 'dark',
  backgroundColor = colors.background.primary,
  style,
}) => {
  const statusBarConfig = statusBarStyle === 'light' 
    ? STATUS_BAR_CONFIG.LIGHT 
    : STATUS_BAR_CONFIG.DARK;

  return (
    <SafeAreaView 
      style={[styles.container, { backgroundColor }, style]} 
      edges={edges}
    >
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ScreenWrapper;
