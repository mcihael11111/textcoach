/**
 * Mobile theme — derived from @textcoach/shared design tokens.
 * React Native requires numeric values, so we flatten and convert here.
 * Change tokens in packages/shared/src/design-tokens/ to update everywhere.
 */
import {
  colors as sharedColors,
  typography as sharedTypography,
  spacing as sharedSpacing,
  radii as sharedRadii,
} from '@textcoach/shared';

// Flatten nested color structure for easy use in StyleSheet
export const colors = {
  primary: sharedColors.primary.highest,
  primaryHigh: sharedColors.primary.high,
  primaryMedium: sharedColors.primary.medium,
  primaryLowest: sharedColors.primary.lowest,
  white: sharedColors.secondary.highest,
  bgSubtle: sharedColors.secondary.high,
  textDark: sharedColors.text.dark,
  textLight: sharedColors.text.light,
  textMuted: sharedColors.text.muted,
  success: sharedColors.semantic.success,
  warning: sharedColors.semantic.warning,
  error: sharedColors.semantic.error,
  info: sharedColors.semantic.info,
};

// Convert CSS px strings to numbers for React Native
export const typography = {
  fontSizes: {
    xs: 11,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
  },
  fontWeights: {
    regular: sharedTypography.fontWeight.regular as '400',
    medium: sharedTypography.fontWeight.medium as '500',
    semibold: sharedTypography.fontWeight.semibold as '600',
    bold: sharedTypography.fontWeight.bold as '700',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
};

export const radii = {
  sm: parseInt(sharedRadii.sm),
  md: parseInt(sharedRadii.md),
  lg: parseInt(sharedRadii.lg),
  pill: parseInt(sharedRadii.pill),
  full: parseInt(sharedRadii.full),
};
