import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { Redirect, useRouter } from 'expo-router';

import { AuthButton, AuthLoadingView, AuthNotice, AuthShell } from '@/components/auth/auth-ui';
import { handleSupabaseAuthCallback } from '@/lib/backend/auth-callback';

type CallbackState = 'processing' | 'recovery' | 'error';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const url = Linking.useLinkingURL();
  const processedUrl = useRef<string | null>(null);
  const [state, setState] = useState<CallbackState>('processing');

  useEffect(() => {
    if (!url || processedUrl.current === url) return;
    processedUrl.current = url;

    void handleSupabaseAuthCallback(url)
      .then((result) => {
        setState(result.flow === 'recovery' ? 'recovery' : 'processing');
        if (result.flow === 'authentication') router.replace('/(tabs)');
      })
      .catch(() => setState('error'));
  }, [router, url]);

  if (state === 'processing') return <AuthLoadingView />;
  if (state === 'recovery') return <Redirect href="/(auth)/recover?mode=update" />;

  return (
    <AuthShell
      title="Link could not be verified"
      description="This authentication link may have expired or already been used. Request a new link and try again."
    >
      <AuthNotice message="The link is invalid or expired." />
      <AuthButton label="Back to sign in" onPress={() => router.replace('/(auth)/sign-in')} />
    </AuthShell>
  );
}
