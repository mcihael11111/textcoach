/**
 * Component-level design tokens.
 * These define consistent sizing and styling for common UI elements
 * across all platforms (mobile, Chrome extension, web).
 */

export const buttons = {
  height: {
    sm: '32px',
    md: '40px',
    lg: '48px',
  },
  padding: {
    sm: '8px 16px',
    md: '10px 20px',
    lg: '14px 24px',
  },
  fontSize: {
    sm: '12px',
    md: '14px',
    lg: '16px',
  },
} as const;

export const cards = {
  padding: '16px',
  borderRadius: '12px',
  gap: '12px',
} as const;

export const inputs = {
  height: '40px',
  padding: '10px 14px',
  borderRadius: '8px',
  fontSize: '14px',
} as const;

export const badges = {
  padding: '4px 10px',
  borderRadius: '12px',
  fontSize: '11px',
} as const;

export const animation = {
  fast: '150ms',
  normal: '250ms',
  slow: '350ms',
} as const;
