import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';

import { handleSupabaseAuthCallback } from '@/lib/backend/auth-callback';

type CallbackState = 'processing' | 'recovery' | 'error';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const url = Linking.useLinkingURL();
  const processedUrl = useRef<string | null>(null);
  const [state, setState] = useState<CallbackState>('processing');

  useEffect(() => {
    if (!url || processedUrl.current === url) {
      return;
    }

    processedUrl.current = url;

    void handleSupabaseAuthCallback(url)
      .then((result) => {
        if (result.flow === 'recovery') {
          setState('recovery');
          return;
        }

        router.replace('/(tabs)');
      })
      .catch(() => {
        setState('error');
      });
  }, [router, url]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      {state === 'processing' ? (
        <>
          <ActivityIndicator />
          <Text style={{ marginTop: 16 }}>Verifying your link…</Text>
        </>
      ) : state === 'recovery' ? (
        <Text style={{ textAlign: 'center' }}>
          Your recovery link has been verified. Password reset will be available
          when the MeetU password recovery screen is implemented.
        </Text>
      ) : (
        <Text style={{ textAlign: 'center' }}>
          This authentication link is invalid or has expired. Please request a
          new link and try again.
        </Text>
      )}
    </View>
  );
}
