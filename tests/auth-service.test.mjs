import test from 'node:test';
import assert from 'node:assert/strict';

import { AUTH_CALLBACK_URL, createAuthService, MeetUAuthError } from '../src/lib/backend/auth-service.mjs';

function createMockAuth(overrides = {}) {
  const calls = {};
  const defaults = {
    signUp: async (payload) => { calls.signUp = payload; return { data: { user: { id: 'user-1' }, session: null }, error: null }; },
    signInWithPassword: async (payload) => { calls.signInWithPassword = payload; return { data: { user: { id: 'user-1' }, session: { access_token: 'test-token' } }, error: null }; },
    resend: async (payload) => { calls.resend = payload; return { error: null }; },
    resetPasswordForEmail: async (...args) => { calls.resetPasswordForEmail = args; return { error: null }; },
    updateUser: async (payload) => { calls.updateUser = payload; return { data: { user: { id: 'user-1' } }, error: null }; },
    signOut: async (payload) => { calls.signOut = payload; return { error: null }; },
    getSession: async () => ({ data: { session: { access_token: 'test-token' } }, error: null }),
    onAuthStateChange: (callback) => { calls.callback = callback; return { data: { subscription: { unsubscribe: () => { calls.unsubscribed = true; } } } }; },
    ...overrides,
  };
  return { client: { auth: defaults }, calls };
}

test('sign-up normalizes email and configures the deep-link callback', async () => {
  const { client, calls } = createMockAuth();
  const result = await createAuthService(client).signUpWithEmail('  TEST@Example.com ', 'password123');
  assert.equal(calls.signUp.email, 'test@example.com');
  assert.equal(calls.signUp.options.emailRedirectTo, AUTH_CALLBACK_URL);
  assert.equal(result.emailConfirmationRequired, true);
  assert.equal(result.session, null);
});

test('sign-up reports confirmation is not required when Supabase returns a session', async () => {
  const { client } = createMockAuth({ signUp: async () => ({ data: { user: { id: 'u' }, session: { access_token: 'token' } }, error: null }) });
  const result = await createAuthService(client).signUpWithEmail('a@example.com', 'password123');
  assert.equal(result.emailConfirmationRequired, false);
});

test('sign-in normalizes email and forwards the password', async () => {
  const { client, calls } = createMockAuth();
  const result = await createAuthService(client).signInWithEmail(' USER@example.com ', 'secret');
  assert.deepEqual(calls.signInWithPassword, { email: 'user@example.com', password: 'secret' });
  assert.equal(result.session.access_token, 'test-token');
});

test('invalid email is rejected before any Supabase request', async () => {
  const { client, calls } = createMockAuth();
  await assert.rejects(
    createAuthService(client).signInWithEmail('not-an-email', 'secret'),
    (error) => error instanceof MeetUAuthError && error.code === 'invalid_input',
  );
  assert.equal(calls.signInWithPassword, undefined);
});

test('empty password is rejected before any Supabase request', async () => {
  const { client, calls } = createMockAuth();
  await assert.rejects(
    createAuthService(client).signInWithEmail('a@example.com', ''),
    (error) => error instanceof MeetUAuthError && error.code === 'invalid_input',
  );
  assert.equal(calls.signInWithPassword, undefined);
});

test('Supabase credential errors are mapped to a safe user-facing error', async () => {
  const { client } = createMockAuth({
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: { code: 'invalid_credentials', message: 'sensitive provider detail' } }),
  });
  await assert.rejects(
    createAuthService(client).signInWithEmail('a@example.com', 'wrong'),
    (error) => error.code === 'invalid_credentials'
      && error.message === 'The email address or password is incorrect.'
      && !error.message.includes('sensitive provider detail'),
  );
});

test('email confirmation errors receive a distinct code', async () => {
  const { client } = createMockAuth({
    signInWithPassword: async () => ({ data: {}, error: { code: 'email_not_confirmed' } }),
  });
  await assert.rejects(createAuthService(client).signInWithEmail('a@example.com', 'secret'), { code: 'email_not_confirmed' });
});

test('rate-limit errors are mapped consistently', async () => {
  const { client } = createMockAuth({
    resend: async () => ({ error: { code: 'over_email_send_rate_limit' } }),
  });
  await assert.rejects(createAuthService(client).resendSignupConfirmation('a@example.com'), { code: 'rate_limited' });
});

test('resend confirmation uses signup type and callback URL', async () => {
  const { client, calls } = createMockAuth();
  await createAuthService(client).resendSignupConfirmation(' A@Example.com ');
  assert.deepEqual(calls.resend, {
    type: 'signup',
    email: 'a@example.com',
    options: { emailRedirectTo: AUTH_CALLBACK_URL },
  });
});

test('password recovery uses the registered callback URL', async () => {
  const { client, calls } = createMockAuth();
  await createAuthService(client).requestPasswordReset(' A@Example.com ');
  assert.deepEqual(calls.resetPasswordForEmail, [
    'a@example.com',
    { redirectTo: AUTH_CALLBACK_URL },
  ]);
});

test('password update sends only the new password and returns the user', async () => {
  const { client, calls } = createMockAuth();
  const user = await createAuthService(client).completePasswordReset('new-secret');
  assert.deepEqual(calls.updateUser, { password: 'new-secret' });
  assert.equal(user.id, 'user-1');
});

test('sign-out is scoped to the current device', async () => {
  const { client, calls } = createMockAuth();
  await createAuthService(client).signOut();
  assert.deepEqual(calls.signOut, { scope: 'local' });
});

test('current session is returned from Supabase', async () => {
  const { client } = createMockAuth();
  const session = await createAuthService(client).getCurrentSession();
  assert.equal(session.access_token, 'test-token');
});

test('auth subscription can be unsubscribed', () => {
  const { client, calls } = createMockAuth();
  const subscription = createAuthService(client).subscribeToAuthChanges(() => {});
  subscription.unsubscribe();
  assert.equal(calls.unsubscribed, true);
});
