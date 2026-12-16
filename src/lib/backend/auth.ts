import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/backend/supabase';

export const AUTH_CALLBACK_URL = 'meetu://auth/callback';

export type AuthResult = {
  user: User | null;
  session: Session | null;
};

export type SignUpResult = AuthResult & {
  emailConfirmationRequired: boolean;
};

export type AuthFailureCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'weak_password'
  | 'rate_limited'
  | 'invalid_input'
  | 'unknown';

export class MeetUAuthError extends Error {
  constructor(
    public readonly code: AuthFailureCode,
    message: string,
  ) {
    super(message);
    this.name = 'MeetUAuthError';
  }
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();

  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new MeetUAuthError('invalid_input', 'Enter a valid email address.');
  }

  return normalized;
}

function validatePassword(password: string): void {
  if (!password) {
    throw new MeetUAuthError('invalid_input', 'Enter your password.');
  }
}

function mapAuthError(error: { code?: string | null }): MeetUAuthError {
  switch (error.code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return new MeetUAuthError(
        'invalid_credentials',
        'The email address or password is incorrect.',
      );
    case 'email_not_confirmed':
      return new MeetUAuthError(
        'email_not_confirmed',
        'Verify your email address before signing in.',
      );
    case 'weak_password':
    case 'password_too_short':
      return new MeetUAuthError(
        'weak_password',
        'Choose a stronger password and try again.',
      );
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new MeetUAuthError(
        'rate_limited',
        'Too many attempts. Wait a moment and try again.',
      );
    default:
      return new MeetUAuthError(
        'unknown',
        'We could not complete that request. Please try again.',
      );
  }
}

/** Register an account. A session is returned only when email confirmation is not required. */
export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<SignUpResult> {
  const normalizedEmail = normalizeEmail(email);
  validatePassword(password);

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo: AUTH_CALLBACK_URL,
    },
  });

  if (error) {
    throw mapAuthError(error);
  }

  return {
    user: data.user,
    session: data.session,
    emailConfirmationRequired: !data.session,
  };
}

/** Sign in an existing account using email and password. */
export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);
  validatePassword(password);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error) {
    throw mapAuthError(error);
  }

  return {
    user: data.user,
    session: data.session,
  };
}

/** Resend the account confirmation email using the registered address. */
export async function resendSignupConfirmation(email: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: normalizedEmail,
    options: {
      emailRedirectTo: AUTH_CALLBACK_URL,
    },
  });

  if (error) {
    throw mapAuthError(error);
  }
}

/** Request a password-reset email. The callback establishes a recovery session. */
export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);

  const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo: AUTH_CALLBACK_URL,
  });

  if (error) {
    throw mapAuthError(error);
  }
}

/** Set a new password after the recovery callback has established a session. */
export async function completePasswordReset(password: string): Promise<User> {
  validatePassword(password);

  const { data, error } = await supabase.auth.updateUser({ password });

  if (error) {
    throw mapAuthError(error);
  }

  return data.user;
}

/** Sign out only this device; other active sessions remain unaffected. */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });

  if (error) {
    throw mapAuthError(error);
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw mapAuthError(error);
  }

  return data.session;
}

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): { unsubscribe: () => void } {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return {
    unsubscribe: () => subscription.unsubscribe(),
  };
}
