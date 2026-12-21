import type { EmailOtpType } from '@supabase/supabase-js';

import { supabase } from '@/lib/backend/supabase';

const APP_SCHEME = 'meetu:';
const CALLBACK_HOST = 'auth';
const CALLBACK_PATH = '/callback';

const EMAIL_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

export type AuthCallbackResult = {
  flow: 'recovery' | 'authentication';
};

/**
 * Exchanges a Supabase Auth redirect for a persisted mobile session.
 *
 * Supports PKCE authorization codes, email token hashes, and implicit-flow
 * access/refresh tokens. Tokens are never logged or included in UI messages.
 */
export async function handleSupabaseAuthCallback(
  callbackUrl: string,
): Promise<AuthCallbackResult> {
  let url: URL;

  try {
    url = new URL(callbackUrl);
  } catch {
    throw new Error('The authentication link is incomplete or has expired.');
  }

  if (
    url.protocol !== APP_SCHEME ||
    url.hostname !== CALLBACK_HOST ||
    url.pathname !== CALLBACK_PATH
  ) {
    throw new Error('This is not a valid MeetU authentication callback.');
  }

  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  const errorDescription =
    url.searchParams.get('error_description') ??
    hashParams.get('error_description');

  if (errorDescription) {
    throw new Error('The authentication link is invalid or has expired.');
  }

  const tokenHash = url.searchParams.get('token_hash');
  const otpType =
    url.searchParams.get('type') ?? hashParams.get('type');

  if (tokenHash && otpType && EMAIL_OTP_TYPES.has(otpType as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: otpType as EmailOtpType,
    });

    if (error) {
      throw new Error('The authentication link is invalid or has expired.');
    }

    return {
      flow: otpType === 'recovery' ? 'recovery' : 'authentication',
    };
  }

  const code = url.searchParams.get('code');

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      throw new Error('The authentication link is invalid or has expired.');
    }

    return {
      flow: otpType === 'recovery' ? 'recovery' : 'authentication',
    };
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');

  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error) {
      throw new Error('The authentication link is invalid or has expired.');
    }

    return {
      flow: otpType === 'recovery' ? 'recovery' : 'authentication',
    };
  }

  throw new Error('The authentication link is incomplete or has expired.');
}
