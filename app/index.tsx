import { Redirect } from 'expo-router';

import { AuthLoadingView } from '@/components/auth/auth-ui';
import { useAuth } from '@/lib/backend/auth-provider';

export default function IndexScreen() {
  const { isLoading, session } = useAuth();

  if (isLoading) return <AuthLoadingView />;
  return <Redirect href={session ? '/(tabs)' : '/(auth)'} />;
}
