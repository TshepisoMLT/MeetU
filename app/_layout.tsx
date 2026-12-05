import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ThemeProvider, toNavigationTheme, useTheme } from '@/theme';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  );
}

function ThemedApp() {
  const { theme } = useTheme();

  return (
    <NavigationThemeProvider value={toNavigationTheme(theme)}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style={theme.mode === 'light' ? 'dark' : 'light'} />
    </NavigationThemeProvider>
  );
}
