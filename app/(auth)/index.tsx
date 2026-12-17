import { useRouter } from 'expo-router';

import { AuthButton, AuthLink, AuthShell } from '@/components/auth/auth-ui';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <AuthShell
      title="Welcome to MeetU"
      description="Connect with people, share moments and stay close to your community."
    >
      <AuthButton label="Create account" onPress={() => router.push('/(auth)/sign-up')} />
      <AuthButton
        label="Sign in"
        variant="secondary"
        onPress={() => router.push('/(auth)/sign-in')}
      />
      <AuthLink label="Continue as a guest is not available yet" onPress={() => undefined} />
    </AuthShell>
  );
}
