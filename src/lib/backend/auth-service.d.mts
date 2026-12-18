import type { AuthChangeEvent, Session, SupabaseClient, User } from '@supabase/supabase-js';

export const AUTH_CALLBACK_URL: 'meetu://auth/callback';
export type AuthResult = { user: User | null; session: Session | null };
export type SignUpResult = AuthResult & { emailConfirmationRequired: boolean };
export type AuthFailureCode =
  | 'invalid_credentials' | 'email_not_confirmed' | 'weak_password'
  | 'rate_limited' | 'invalid_input' | 'unknown';
export class MeetUAuthError extends Error {
  readonly code: AuthFailureCode;
  constructor(code: AuthFailureCode, message: string);
}
export function createAuthService(client: Pick<SupabaseClient, 'auth'>): {
  signUpWithEmail(email: string, password: string): Promise<SignUpResult>;
  signInWithEmail(email: string, password: string): Promise<AuthResult>;
  resendSignupConfirmation(email: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  completePasswordReset(password: string): Promise<User>;
  signOut(): Promise<void>;
  getCurrentSession(): Promise<Session | null>;
  subscribeToAuthChanges(callback: (event: AuthChangeEvent, session: Session | null) => void): { unsubscribe: () => void };
};
