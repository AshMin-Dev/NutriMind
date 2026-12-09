import { Gabarito_400Regular, Gabarito_500Medium, Gabarito_600SemiBold, Gabarito_700Bold, useFonts } from '@expo-google-fonts/gabarito';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { LowFood } from '@/components/low-food';
import { CookProvider } from '@/context/cook';
import { MeProvider } from '@/context/me';
import { PantryProvider } from '@/context/pantry';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Gabarito_400Regular, Gabarito_500Medium, Gabarito_600SemiBold, Gabarito_700Bold });
  const ready = loaded || !!error; // Without the font the app still works in the system font.

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={DefaultTheme}>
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
              <Stack.Screen name="dish/[id]" />
              <Stack.Screen name="cooking/[id]" options={{ animation: 'fade' }} />
              <Stack.Screen name="enjoy" options={{ animation: 'fade', gestureEnabled: false }} />
            </Stack>
            <LowFood />
          </CookProvider>
        </MeProvider>
      </PantryProvider>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
