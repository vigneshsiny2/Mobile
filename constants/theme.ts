/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

export const Palette = {
  white: '#ffffff',
  ink: '#042026',
  deepTeal: '#003b46',
  teal: '#07575b',
  seafoam: '#66a5ad',
};

const tintColorLight = Palette.teal;
const tintColorDark = Palette.seafoam;

export const Colors = {
  light: {
    text: Palette.ink,
    background: Palette.white,
    tint: tintColorLight,
    icon: Palette.deepTeal,
    tabIconDefault: Palette.seafoam,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: Palette.white,
    background: Palette.ink,
    tint: tintColorDark,
    icon: Palette.seafoam,
    tabIconDefault: Palette.seafoam,
    tabIconSelected: tintColorDark,
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
