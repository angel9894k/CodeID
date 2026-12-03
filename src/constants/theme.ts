/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  onyx: '#222526',
  graphite: '#353A3E',
  platinum: '#E0E0E0',
  jetBlack: '#1A1A1A',
  ash: '#BFBFBF',
} as const;

export const AppColors = {
  light: {
    text: Palette.onyx,
    muted: Palette.graphite,
    accent: Palette.graphite,
    background: Palette.platinum,
    surface: Palette.ash,
    raised: Palette.platinum,
    border: 'rgba(53, 58, 62, 0.18)',
    divider: 'rgba(53, 58, 62, 0.2)',
    overlay: 'rgba(26, 26, 26, 0.45)',
    darkSurface: Palette.onyx,
    darkText: Palette.platinum,
    darkMuted: Palette.ash,
    deepSurface: Palette.graphite,
    onAccent: Palette.platinum,
    buttonSurface: Palette.platinum,
    qrSurface: Palette.ash,
    disabledSurface: Palette.ash,
    disabledText: Palette.graphite,
    deleteSurface: Palette.jetBlack,
    deleteText: Palette.platinum,
  },
  dark: {
    text: Palette.platinum,
    muted: Palette.ash,
    accent: Palette.ash,
    background: Palette.jetBlack,
    surface: Palette.onyx,
    raised: Palette.graphite,
    border: 'rgba(191, 191, 191, 0.22)',
    divider: 'rgba(191, 191, 191, 0.2)',
    overlay: 'rgba(0, 0, 0, 0.68)',
    darkSurface: Palette.onyx,
    darkText: Palette.platinum,
    darkMuted: Palette.ash,
    deepSurface: Palette.graphite,
    onAccent: Palette.jetBlack,
    buttonSurface: Palette.graphite,
    qrSurface: Palette.graphite,
    disabledSurface: Palette.onyx,
    disabledText: Palette.ash,
    deleteSurface: Palette.jetBlack,
    deleteText: Palette.platinum,
  },
} as const;

export type AppColorScheme = keyof typeof AppColors;
export type ThemeColors = (typeof AppColors)[AppColorScheme];

export const Colors = {
  light: {
    text: Palette.onyx,
    background: Palette.platinum,
    backgroundElement: Palette.ash,
    backgroundSelected: Palette.platinum,
    textSecondary: Palette.graphite,
  },
  dark: {
    text: Palette.platinum,
    background: Palette.jetBlack,
    backgroundElement: Palette.onyx,
    backgroundSelected: Palette.graphite,
    textSecondary: Palette.ash,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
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
