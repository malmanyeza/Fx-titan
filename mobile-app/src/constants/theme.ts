import { Platform } from 'react-native';

export const Colors = {
  // We enforce dark mode Fintech UI globally
  light: {
    text: '#ffffff',
    textSecondary: '#94A3B8',
    background: '#08111F',
    cardBackground: 'rgba(11, 21, 40, 0.65)',
    backgroundElement: '#101E38',
    backgroundSelected: '#1E293B',
    border: 'rgba(255, 255, 255, 0.08)',
    
    primary: '#2563EB',
    secondary: '#4F8BFF',
    gold: '#F5B301',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
  dark: {
    text: '#ffffff',
    textSecondary: '#94A3B8',
    background: '#08111F',
    cardBackground: 'rgba(11, 21, 40, 0.65)',
    backgroundElement: '#101E38',
    backgroundSelected: '#1E293B',
    border: 'rgba(255, 255, 255, 0.08)',
    
    primary: '#2563EB',
    secondary: '#4F8BFF',
    gold: '#F5B301',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
} as const;

export type ThemeColor = keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'Inter',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Inter',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const GlassTokens = {
  blurIntensity: 25,
  blurTint: 'dark' as const,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.08)',
  backgroundColor: 'rgba(11, 21, 40, 0.45)',
  reflectionColor: 'rgba(255, 255, 255, 0.04)',
};
