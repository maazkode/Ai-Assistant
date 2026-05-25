export const commonColors = {
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  feature: {
    cooking: '#3B82F6',
    rewrite: '#3B82F6',
    explain: '#3B82F6',
    translate: '#3B82F6',
    brainstorm: '#3B82F6',
    summarize: '#3B82F6',
    code: '#3B82F6',
    travel: '#3B82F6',
  },
  gradients: {
    blue: ['#1E3A8A', '#3B82F6', '#93C5FD'],
    purple: ['#581C87', '#8B5CF6', '#C4B5FD'],
    green: ['#065F46', '#10B981', '#6EE7B7'],
    yellow: ['#78350F', '#F59E0B', '#FDE68A'],
    pink: ['#831843', '#EC4899', '#F9A8D4'],
  },
};

export const lightColors = {
  ...commonColors,
  primary: '#1E40AF',
  primaryLight: '#3B82F6',
  primaryDark: '#1E3A8A',
  secondary: '#8B5CF6',
  secondaryLight: '#A78BFA',
  secondaryDark: '#6D28D9',
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    inverse: '#FFFFFF',
  },
  background: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',
    tertiary: '#F3F4F6',
  },
  border: {
    light: '#E5E7EB',
    medium: '#D1D5DB',
    dark: '#9CA3AF',
  },
  shadow: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.2)',
  },
};

export const darkColors = {
  ...commonColors,
  primary: '#3B82F6',
  primaryLight: '#60A5FA',
  primaryDark: '#1D4ED8',
  secondary: '#A78BFA',
  secondaryLight: '#C4B5FD',
  secondaryDark: '#7C3AED',
  text: {
    primary: '#F9FAFB',
    secondary: '#D1D5DB',
    // tertiary: '#9CA3AF',
    tertiary: '#ced8e9ff',
    inverse: '#111827',
  },
  background: {
    primary: '#0F172A',
    secondary: '#1E293B',
    tertiary: '#334155',
  },
  border: {
    light: '#1E293B',
    medium: '#334155',
    dark: '#475569',
  },
  shadow: {
    light: 'rgba(0, 0, 0, 0.3)',
    medium: 'rgba(0, 0, 0, 0.4)',
    dark: 'rgba(0, 0, 0, 0.5)',
  },
};

// Default export as lightColors for backward compatibility
export const colors = lightColors;

export type Colors = typeof lightColors;
