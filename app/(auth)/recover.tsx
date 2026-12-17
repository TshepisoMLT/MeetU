import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AuthButton, AuthField, AuthLink, AuthNotice, AuthShell } from '@/components/auth/auth-ui';
import { completePasswordReset, requestPasswordReset, signOut } from '@/lib/backend/auth';

export default function PasswordRecoveryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isUpdateMode = params.mode === 'update';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequest = async () => {
    setError('');
    setMessage('');
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setMessage('If an account exists for that email address, a password reset link will be sent.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to request a reset link. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    setError('');
    setMessage('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    try {
      await completePasswordReset(password);
      await signOut();
      router.replace('/(auth)/sign-in');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update your password. Request a new link and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={isUpdateMode ? 'Create a new password' : 'Reset your password'}
      description={isUpdateMode
        ? 'Choose a new password for your MeetU account.'
        : 'Enter the email address linked to your account. We will send you a password reset link.'}
      footer={<AuthLink label="Back to sign in" onPress={() => router.replace('/(auth)/sign-in')} />}
    >
      {isUpdateMode ? (
        <>
          <AuthField
            label="New password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter a new password"
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <AuthField
            label="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Enter the password again"
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          {error ? <AuthNotice message={error} /> : null}
          <AuthButton
            label="Update password"
            onPress={handleUpdate}
            loading={isSubmitting}
            disabled={!password || !confirmPassword}
          />
        </>
      ) : (
        <>
          <AuthField
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />
          {message ? <AuthNotice variant="success" message={message} /> : null}
          {error ? <AuthNotice message={error} /> : null}
          <AuthButton
            label="Send reset link"
            onPress={handleRequest}
            loading={isSubmitting}
            disabled={!email.trim()}
          />
        </>
      )}
    </AuthShell>
  );
}
