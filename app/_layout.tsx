import { Fraunces_400Regular_Italic, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { C, DARK_MODE } from '@/constants/mango';
import { LowFood } from '@/components/low-food';
import { CookProvider } from '@/context/cook';
import { MeProvider } from '@/context/me';
import { PantryProvider } from '@/context/pantry';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

// Screens and moves between them use the app's own page colour, light or dark.
const THEME = { ...DefaultTheme, dark: DARK_MODE, colors: { ...DefaultTheme.colors, background: C.page, card: C.page, text: C.ink, border: C.line, primary: C.cta } };

export default function RootLayout() {
  const [loaded, error] = useFonts({ PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, Fraunces_600SemiBold, Fraunces_400Regular_Italic });
  const ready = loaded || !!error; // Without the font the app still works in the system font.

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={THEME}>
      <PantryProvider>
        <MeProvider>
          <CookProvider>
            <Stack screenOptions={{ headerShown: false, freezeOnBlur: true }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
              <Stack.Screen name="stock" />
              <Stack.Screen name="make" />
              <Stack.Screen name="ideas" options={{ animation: 'fade' }} />
              <Stack.Screen name="eat" />
              <Stack.Screen name="writing" options={{ animation: 'fade' }} />
              <Stack.Screen name="add-food" />
              <Stack.Screen name="edit-profile" />
              {/* The dish page draws over Today, so the plate can lift off the table into it. */}
              <Stack.Screen name="dish/[id]" options={{ presentation: 'transparentModal', animation: 'none' }} />
              <Stack.Screen name="cooking/[id]" options={{ animation: 'fade' }} />
              <Stack.Screen name="enjoy" options={{ animation: 'fade', gestureEnabled: false }} />
            </Stack>
            <LowFood />
          </CookProvider>
        </MeProvider>
      </PantryProvider>
      <StatusBar style={DARK_MODE ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}
