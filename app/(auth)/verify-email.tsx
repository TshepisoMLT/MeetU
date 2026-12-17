import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AuthButton, AuthLink, AuthNotice, AuthShell } from '@/components/auth/auth-ui';
import { resendSignupConfirmation } from '@/lib/backend/auth';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = typeof params.email === 'string' ? params.email : '';
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResend = async () => {
    setMessage('');
    setError('');
    setIsSubmitting(true);
    try {
      await resendSignupConfirmation(email);
      setMessage('A new verification email has been requested. Check your inbox.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to resend the email. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Check your email"
      description={email ? `We sent a verification link to ${email}. Open that link to verify your account and return to MeetU.` : 'Open the verification link we sent to your email address to return to MeetU.'}
      footer={<AuthLink label="Back to sign in" onPress={() => router.replace('/(auth)/sign-in')} />}
    >
      {message ? <AuthNotice variant="success" message={message} /> : null}
      {error ? <AuthNotice message={error} /> : null}
      <AuthButton label="Resend verification email" onPress={handleResend} loading={isSubmitting} disabled={!email} />
      <AuthButton label="Return to sign in" variant="secondary" onPress={() => router.replace('/(auth)/sign-in')} />
    </AuthShell>
  );
}
