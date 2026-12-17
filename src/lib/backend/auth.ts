import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/backend/supabase';
import { createAuthService } from './auth-service.mjs';

export { AUTH_CALLBACK_URL, MeetUAuthError } from './auth-service.mjs';
export type { AuthFailureCode, AuthResult, SignUpResult } from './auth-service.mjs';

const authService = createAuthService(supabase);

/** Register an account. A session is returned only when email confirmation is not required. */
export const signUpWithEmail = authService.signUpWithEmail;

/** Sign in an existing account using email and password. */
export const signInWithEmail = authService.signInWithEmail;

/** Resend the account confirmation email using the registered address. */
export const resendSignupConfirmation = authService.resendSignupConfirmation;

/** Request a password-reset email. The callback establishes a recovery session. */
export const requestPasswordReset = authService.requestPasswordReset;

/** Set a new password after the recovery callback has established a session. */
export const completePasswordReset = authService.completePasswordReset;

/** Sign out only this device; other active sessions remain unaffected. */
export const signOut = authService.signOut;

export const getCurrentSession = (): Promise<Session | null> => authService.getCurrentSession();

export const subscribeToAuthChanges = (
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): { unsubscribe: () => void } => authService.subscribeToAuthChanges(callback);
