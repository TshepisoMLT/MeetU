import { Redirect, Stack, useSegments, useLocalSearchParams } from 'expo-router';

import { AuthLoadingView } from '@/components/auth/auth-ui';
import { useAuth } from '@/lib/backend/auth-provider';

export default function AuthLayout() {
  const { isLoading, session } = useAuth();
  const segments = useSegments();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isPasswordRecovery = segments.includes('recover') && params.mode === 'update';

  if (isLoading) return <AuthLoadingView />;
  if (session && !isPasswordRecovery) return <Redirect href="/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}
