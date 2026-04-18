import { Platform } from 'react-native';

export const Colors = {
  dark: {
    // legacy keys (used by themed-text / themed-view / tab layout)
    text:             '#EDEDED',
    background:       '#1F2421',
    tint:             '#A67B5B',
    icon:             '#8A8A8A',
    tabIconDefault:   '#8A8A8A',
    tabIconSelected:  '#A67B5B',
    // semantic keys
    bg:               '#1F2421',
    surface:          '#2A2F2B',
    surfaceAlt:       '#333838',
    primary:          '#3A4F4F',
    accent:           '#A67B5B',
    textPrimary:      '#EDEDED',
    textSecondary:    '#B7B7B7',
    textMuted:        '#8A8A8A',
    success:          '#6BA292',
    danger:           '#CC0055',
    border:           '#3A4F4F',
    borderStrong:     '#4A5F5F',
    tabBar:           '#232927',
  },
  light: {
    // legacy keys
    text:             '#1C2320',
    background:       '#F2EDE8',
    tint:             '#A67B5B',
    icon:             '#6A7A74',
    tabIconDefault:   '#8A9490',
    tabIconSelected:  '#A67B5B',
    // semantic keys — same earthy palette, inverted brightness
    bg:               '#F2EDE8',
    surface:          '#FFFFFF',
    surfaceAlt:       '#F8F4F0',
    primary:          '#3A4F4F',
    accent:           '#A67B5B',
    textPrimary:      '#1C2320',
    textSecondary:    '#4A5550',
    textMuted:        '#8A9490',
    success:          '#4E8A7A',
    danger:           '#CC0055',
    border:           '#D9CFC4',
    borderStrong:     '#B8AFA8',
    tabBar:           '#FDFAF7',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans:    'system-ui',
    serif:   'ui-serif',
    rounded: 'ui-rounded',
    mono:    'ui-monospace',
  },
  default: {
    sans:    'normal',
    serif:   'serif',
    rounded: 'normal',
    mono:    'monospace',
  },
  web: {
    sans:    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif:   "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono:    "SFMono-Regular, Menlo, Monaco, Consolas, 'Courier New', monospace",
  },
});
