import { moderateScale } from '../utils/responsive';

export const spacing = {
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  base: moderateScale(16),
  lg: moderateScale(20),
  xl: moderateScale(24),
  '2xl': moderateScale(32),
  '3xl': moderateScale(40),
  '4xl': moderateScale(48),
  '5xl': moderateScale(64),
};

export const borderRadius = {
  none: 0,
  xs: moderateScale(2),
  sm: moderateScale(4),
  md: moderateScale(8),
  lg: moderateScale(12),
  xl: moderateScale(16),
  '2xl': moderateScale(20),
  '3xl': moderateScale(24),
  full: 9999,
};

export type Spacing = typeof spacing;
export type BorderRadius = typeof borderRadius;
