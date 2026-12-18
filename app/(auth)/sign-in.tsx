import { useState } from 'react';
import { useRouter } from 'expo-router';

import { AuthButton, AuthField, AuthLink, AuthNotice, AuthShell } from '@/components/auth/auth-ui';
import { signInWithEmail } from '@/lib/backend/auth';

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      router.replace('/(tabs)');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in with the email address and password linked to your account."
      footer={<AuthLink label="New to MeetU? Create an account" onPress={() => router.push('/(auth)/sign-up')} />}
    >
      <AuthField
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <AuthField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      <AuthLink label="Forgot password?" align="right" onPress={() => router.push('/(auth)/recover')} />
      {error ? <AuthNotice message={error} /> : null}
      <AuthButton
        label="Sign in"
        onPress={handleSignIn}
        loading={isSubmitting}
        disabled={!email.trim() || !password}
      />
    </AuthShell>
  );
}
