import '../global.css';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider } from '@/lib/backend/auth-provider';
import { ThemeProvider, toNavigationTheme, useTheme } from '@/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemedApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

function ThemedApp() {
  const { theme } = useTheme();

  return (
    <NavigationThemeProvider value={toNavigationTheme(theme)}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="story-create" options={{
          presentation: 'formSheet',
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.42, 0.62],
          contentStyle: { backgroundColor: theme.colors.background },
        }} />
        <Stack.Screen name="story-camera" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="story-editor" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="story-text" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="story-viewer" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
      </Stack>
      <StatusBar style={theme.mode === 'light' ? 'dark' : 'light'} />
    </NavigationThemeProvider>
  );
}
