export function normalizeEmailOrNull(email: string): string | null;
export function hasPassword(password: string): boolean;
export type AuthFailureCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'weak_password'
  | 'rate_limited'
  | 'unknown';
export function mapAuthErrorCode(code?: string | null): AuthFailureCode;
