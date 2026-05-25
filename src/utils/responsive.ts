import { Dimensions, PixelRatio } from 'react-native';
import { useState, useEffect, useCallback } from 'react';

// Guideline base width
const BASE_WIDTH = 360;

// Get initial dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Scales a value based on device width using a guideline base width of 360
 * @param size - The size to scale
 * @returns Scaled size based on device width
 */
export const scale = (size: number): number => {
  const { width } = Dimensions.get('window');
  return (width / BASE_WIDTH) * size;
};

/**
 * Moderately scales a value to avoid extreme scaling
 * Partially scales size by the given factor (default: 0.5)
 * @param size - The size to scale
 * @param factor - The scaling factor (0 = no scaling, 1 = full scaling, default: 0.5)
 * @returns Moderately scaled size
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  const scaledSize = scale(size);
  return size + (scaledSize - size) * factor;
};

/**
 * Scales fonts based on device width and applies PixelRatio.getFontScale() for accessibility
 * @param size - The font size to scale
 * @returns Scaled font size with accessibility support
 */
export const scaleFont = (size: number): number => {
  const { width } = Dimensions.get('window');
  const fontScale = PixelRatio.getFontScale();
  const scaledSize = (width / BASE_WIDTH) * size;
  return scaledSize * fontScale;
};

/**
 * Check if device is a tablet
 * @returns True if tablet
 */
export const isTablet = (): boolean => {
  const { width } = Dimensions.get('window');
  return width >= 768;
};

/**
 * Check if device is a small phone
 * @returns True if small phone
 */
export const isSmallDevice = (): boolean => {
  const { width } = Dimensions.get('window');
  return width < 375;
};

/**
 * Check if device is in landscape mode
 * @returns True if landscape
 */
export const isLandscape = (): boolean => {
  const { width, height } = Dimensions.get('window');
  return width > height;
};

/**
 * Get number of columns for grid based on device size
 * @returns Number of columns
 */
export const getGridColumns = (): number => {
  if (isTablet()) {
    return isLandscape() ? 4 : 3;
  }
  return isLandscape() ? 4 : 3;
};

/**
 * Get responsive value based on device size
 * @param small - Value for small devices
 * @param medium - Value for medium devices
 * @param large - Value for large devices/tablets
 * @returns Appropriate value
 */
export const getResponsiveValue = <T,>(small: T, medium: T, large: T): T => {
  if (isTablet()) return large;
  if (isSmallDevice()) return small;
  return medium;
};

/**
 * Custom hook that provides responsive values and updates on orientation/dimension changes
 * @returns Object with width, height, scale, moderateScale, and scaleFont functions
 */
export const useResponsive = () => {
  const [dimensions, setDimensions] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({
        width: window.width,
        height: window.height,
      });
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  // Memoize scale functions to prevent unnecessary re-renders
  const scaleFn = useCallback((size: number): number => {
    return (dimensions.width / BASE_WIDTH) * size;
  }, [dimensions.width]);

  const moderateScaleFn = useCallback((size: number, factor: number = 0.5): number => {
    const scaledSize = scaleFn(size);
    return size + (scaledSize - size) * factor;
  }, [scaleFn]);

  const scaleFontFn = useCallback((size: number): number => {
    const fontScale = PixelRatio.getFontScale();
    const scaledSize = scaleFn(size);
    return scaledSize * fontScale;
  }, [scaleFn]);

  return {
    width: dimensions.width,
    height: dimensions.height,
    scale: scaleFn,
    moderateScale: moderateScaleFn,
    scaleFont: scaleFontFn,
    isTablet: dimensions.width >= 768,
    isSmallDevice: dimensions.width < 375,
    isLandscape: dimensions.width > dimensions.height,
  };
};

// Export static dimensions for backward compatibility
export const dimensions = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
};

// Export verticalScale for backward compatibility if needed
export const verticalScale = (size: number): number => {
  const { height } = Dimensions.get('window');
  const BASE_HEIGHT = 800; // Base height for vertical scaling
  return (height / BASE_HEIGHT) * size;
};

// Export normalizeFont for backward compatibility
export const normalizeFont = (size: number): number => {
  return Math.round(PixelRatio.roundToNearestPixel(scaleFont(size)));
};
