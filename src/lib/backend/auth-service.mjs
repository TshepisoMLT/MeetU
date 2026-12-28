export const AUTH_CALLBACK_URL = 'meetu://auth/callback';

export class MeetUAuthError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'MeetUAuthError';
    this.code = code;
  }
}

function normalizeEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalized)) {
    throw new MeetUAuthError('invalid_input', 'Enter a valid email address.');
  }
  return normalized;
}

function validatePassword(password) {
  if (!password) throw new MeetUAuthError('invalid_input', 'Enter your password.');
}

function mapAuthError(error) {
  switch (error.code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return new MeetUAuthError('invalid_credentials', 'The email address or password is incorrect.');
    case 'email_not_confirmed':
      return new MeetUAuthError('email_not_confirmed', 'Verify your email address before signing in.');
    case 'user_already_exists':
    case 'email_exists':
      return new MeetUAuthError(
        'account_unavailable',
        'We couldn’t create an account with those details. If you already have an account, sign in or reset your password.',
      );
    case 'weak_password':
    case 'password_too_short':
      return new MeetUAuthError('weak_password', 'Choose a stronger password and try again.');
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new MeetUAuthError('rate_limited', 'Too many attempts. Wait a moment and try again.');
    default:
      return new MeetUAuthError('unknown', 'We could not complete that request. Please try again.');
  }
}

export function createAuthService(client) {
  const auth = client.auth;

  async function signUpWithEmail(email, password) {
    const normalizedEmail = normalizeEmail(email);
    validatePassword(password);
    const { data, error } = await auth.signUp({
      email: normalizedEmail,
      password,
      options: { emailRedirectTo: AUTH_CALLBACK_URL },
    });
    if (error) throw mapAuthError(error);
    return { user: data.user, session: data.session, emailConfirmationRequired: !data.session };
  }

  async function signInWithEmail(email, password) {
    const normalizedEmail = normalizeEmail(email);
    validatePassword(password);
    const { data, error } = await auth.signInWithPassword({ email: normalizedEmail, password });
    if (error) throw mapAuthError(error);
    return { user: data.user, session: data.session };
  }

  async function resendSignupConfirmation(email) {
    const normalizedEmail = normalizeEmail(email);
    const { error } = await auth.resend({
      type: 'signup',
      email: normalizedEmail,
      options: { emailRedirectTo: AUTH_CALLBACK_URL },
    });
    if (error) throw mapAuthError(error);
  }

  async function requestPasswordReset(email) {
    const normalizedEmail = normalizeEmail(email);
    const { error } = await auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: AUTH_CALLBACK_URL,
    });
    if (error) throw mapAuthError(error);
  }

  async function completePasswordReset(password) {
    validatePassword(password);
    const { data, error } = await auth.updateUser({ password });
    if (error) throw mapAuthError(error);
    return data.user;
  }

  async function signOut() {
    const { error } = await auth.signOut({ scope: 'local' });
    if (error) throw mapAuthError(error);
  }

  async function getCurrentSession() {
    const { data, error } = await auth.getSession();
    if (error) throw mapAuthError(error);
    return data.session;
  }

  function subscribeToAuthChanges(callback) {
    const { data: { subscription } } = auth.onAuthStateChange(callback);
    return { unsubscribe: () => subscription.unsubscribe() };
  }

  return {
    signUpWithEmail,
    signInWithEmail,
    resendSignupConfirmation,
    requestPasswordReset,
    completePasswordReset,
    signOut,
    getCurrentSession,
    subscribeToAuthChanges,
  };
}
