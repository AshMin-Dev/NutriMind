import { Appearance } from 'react-native';

// The NutriMind look ("Calm"): butter page, herb green for the one action, saffron for highlights.
// New screens take their colours and fonts from here.
const LIGHT = {
  ink: '#1E2A1F',
  muted: '#66705F',
  white: '#FBF8EC', // cards and text on dark buttons
  soft: '#ECE5C8',
  line: '#E2DBBF',
  edge: '#CFC6A6',
  page: '#F4EFD9', // the butter page colour
  cta: '#2F5B3A', // herb green: the one action colour
  accent: '#E3A33A', // saffron: bars, progress, highlights
  tint: '#F7E3B5', // light saffron: selected chips, things to buy
  tintInk: '#7A4A00',
  warn: '#C0562F', // running low, chilli heat
  green: '#2F7A47',
  greenl: '#DDEBD6',
  quote: '#6B5A2E', // the line under a dish name
};

// Dark: the deep olive of the prototype, with light green for the one action.
// Same names, so "white" is the card colour and the text on action buttons (dark here, on light green).
const DARK: typeof LIGHT = {
  ink: '#EEF0E2',
  muted: '#A3AB98',
  white: '#20251D',
  soft: '#2A3026',
  line: '#2E352B',
  edge: '#475040',
  page: '#161A14',
  cta: '#A8D5A2',
  accent: '#E8B04A',
  tint: '#3A3220',
  tintInk: '#F2C56B',
  warn: '#F07A62',
  green: '#9CD49A',
  greenl: '#253326',
  quote: '#D9C48F',
};

/** True when the phone is in dark mode as the app opens. A switch while the app runs shows after reopening it. */
export const DARK_MODE = Appearance.getColorScheme() === 'dark';
export const C = DARK_MODE ? DARK : LIGHT;

export const F = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  title: 'Fraunces_600SemiBold',
  quote: 'Fraunces_400Regular_Italic',
} as const;
