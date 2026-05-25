import { Platform, StatusBar } from 'react-native';

/**
 * Safe Area Configuration
 * Handles edge-to-edge display for Android 16+, older Android versions, and iOS
 */

/**
 * Get the appropriate status bar height
 * Android 16+ uses edge-to-edge, so we need to account for status bar
 */
export const getStatusBarHeight = (): number => {
  if (Platform.OS === 'android') {
    // Android 16+ edge-to-edge support
    return StatusBar.currentHeight || 0;
  }
  return 0; // iOS handled by SafeAreaView
};

/**
 * Safe area edges configuration for screens
 * Use this with SafeAreaView's edges prop
 */
export const SAFE_AREA_EDGES = {
  // Full screen with all edges protected (Welcome, Auth screens)
  FULL: ['top', 'bottom', 'left', 'right'] as const,
  
  // Top and bottom edges only (Most screens with custom headers)
  VERTICAL: ['top', 'bottom'] as const,
  
  // Top edge only (Screens with bottom tabs or custom bottom)
  TOP_ONLY: ['top'] as const,
  
  // Bottom edge only (Screens with custom top navigation)
  BOTTOM_ONLY: ['bottom'] as const,
  
  // No edges (Modals, overlays)
  NONE: [] as const,
};

/**
 * Status Bar configuration for different screen types
 * 
 * DARK - Use on light backgrounds (white/light colors)
 * - Shows dark icons (clock, battery, etc.)
 * 
 * LIGHT - Use on dark backgrounds (dark colors)
 * - Shows light/white icons
 * 
 * For proper visibility on white backgrounds, we use dark-content style
 */
export const STATUS_BAR_CONFIG = {
  LIGHT: {
    barStyle: 'light-content' as const,
    backgroundColor: 'transparent',
    translucent: true,
  },
  DARK: {
    barStyle: 'dark-content' as const,
    backgroundColor: 'transparent',
    translucent: true,
  },
};

/**
 * Check if device is running Android 16 or higher (edge-to-edge)
 */
export const isAndroidEdgeToEdge = (): boolean => {
  if (Platform.OS === 'android' && Platform.Version) {
    return Platform.Version >= 35; // Android 16 is API level 35
  }
  return false;
};

/**
 * Get appropriate KeyboardAvoidingView behavior
 */
export const getKeyboardBehavior = (): 'padding' | 'height' | undefined => {
  return Platform.OS === 'ios' ? 'padding' : 'height';
};

/**
 * Get appropriate KeyboardAvoidingView offset
 */
export const getKeyboardOffset = (): number => {
  if (Platform.OS === 'ios') {
    return 0;
  }
  return 0;
};
