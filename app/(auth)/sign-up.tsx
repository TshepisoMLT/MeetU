import { useState } from 'react';
import { useRouter } from 'expo-router';

import { AuthButton, AuthField, AuthLink, AuthNotice, AuthShell } from '@/components/auth/auth-ui';
import { signUpWithEmail } from '@/lib/backend/auth';

export default function SignUpScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const result = await signUpWithEmail(email, password);
      if (result.emailConfirmationRequired) {
        router.replace({ pathname: '/(auth)/verify-email', params: { email: email.trim().toLowerCase() } });
      } else {
        router.replace('/(tabs)');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to create your account. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      description="Use your email address and choose a password to get started."
      footer={<AuthLink label="Already have an account? Sign in" onPress={() => router.replace('/(auth)/sign-in')} />}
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
        placeholder="Create a password"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <AuthNotice variant="success" message="Use a password that meets the requirements for your account." />
      {error ? <AuthNotice message={error} /> : null}
      <AuthButton
        label="Create account"
        onPress={handleSignUp}
        loading={isSubmitting}
        disabled={!email.trim() || !password}
      />
    </AuthShell>
  );
}
