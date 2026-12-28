import assert from 'node:assert/strict';
import test from 'node:test';

import { AUTH_CALLBACK_URL, MeetUAuthError, createAuthService } from '../../src/lib/backend/auth-service.mjs';

function createClient(overrides = {}) {
  const calls = [];
  const auth = {
    signUp: async (input) => { calls.push(['signUp', input]); return { data: { user: { id: 'user-1' }, session: null }, error: null }; },
    signInWithPassword: async (input) => { calls.push(['signInWithPassword', input]); return { data: { user: { id: 'user-1' }, session: { access_token: 'session-token' } }, error: null }; },
    resend: async (input) => { calls.push(['resend', input]); return { error: null }; },
    resetPasswordForEmail: async (...args) => { calls.push(['resetPasswordForEmail', ...args]); return { error: null }; },
    updateUser: async (input) => { calls.push(['updateUser', input]); return { data: { user: { id: 'user-1' } }, error: null }; },
    signOut: async (input) => { calls.push(['signOut', input]); return { error: null }; },
    getSession: async () => { calls.push(['getSession']); return { data: { session: { access_token: 'session-token' } }, error: null }; },
    onAuthStateChange: (callback) => { calls.push(['onAuthStateChange', callback]); return { data: { subscription: { unsubscribe: () => calls.push(['unsubscribe']) } } }; },
    ...overrides,
  };
  return { client: { auth }, calls };
}

test('sign-up normalizes email and requests the MeetU callback URL', async () => {
  const { client, calls } = createClient();
  const result = await createAuthService(client).signUpWithEmail('  Person@Example.com ', 'password-123');
  assert.equal(result.emailConfirmationRequired, true);
  assert.equal(result.user.id, 'user-1');
  assert.deepEqual(calls[0], ['signUp', {
    email: 'person@example.com',
    password: 'password-123',
    options: { emailRedirectTo: AUTH_CALLBACK_URL },
  }]);
});

test('sign-up reports confirmation not required when Supabase returns a session', async () => {
  const { client } = createClient({
    signUp: async () => ({ data: { user: { id: 'user-1' }, session: { access_token: 'token' } }, error: null }),
  });
  const result = await createAuthService(client).signUpWithEmail('person@example.com', 'password-123');
  assert.equal(result.emailConfirmationRequired, false);
  assert.ok(result.session);
});

test('duplicate account signup returns a useful non-disclosing message', async () => {
  const { client } = createClient({
    signUp: async () => ({ data: { user: null, session: null }, error: { code: 'user_already_exists' } }),
  });
  await assert.rejects(
    createAuthService(client).signUpWithEmail('person@example.com', 'password-123'),
    (error) => error instanceof MeetUAuthError
      && error.code === 'account_unavailable'
      && error.message.includes('sign in or reset your password'),
  );
});

test('invalid input is rejected before calling Supabase', async () => {
  const { client, calls } = createClient();
  await assert.rejects(
    createAuthService(client).signInWithEmail('not-an-email', 'password'),
    (error) => error instanceof MeetUAuthError && error.code === 'invalid_input',
  );
  await assert.rejects(
    createAuthService(client).signInWithEmail('person@example.com', ''),
    (error) => error instanceof MeetUAuthError && error.code === 'invalid_input',
  );
  assert.equal(calls.length, 0);
});

test('provider errors are mapped to non-sensitive application errors', async () => {
  const { client } = createClient({
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: { code: 'invalid_credentials' } }),
  });
  await assert.rejects(
    createAuthService(client).signInWithEmail('person@example.com', 'wrong'),
    (error) => error instanceof MeetUAuthError
      && error.code === 'invalid_credentials'
      && error.message === 'The email address or password is incorrect.',
  );
});

test('confirmation resend and password recovery use the callback URL', async () => {
  const { client, calls } = createClient();
  const service = createAuthService(client);
  await service.resendSignupConfirmation(' Person@Example.com ');
  await service.requestPasswordReset(' Person@Example.com ');
  assert.deepEqual(calls[0], ['resend', {
    type: 'signup',
    email: 'person@example.com',
    options: { emailRedirectTo: AUTH_CALLBACK_URL },
  }]);
  assert.deepEqual(calls[1], ['resetPasswordForEmail', 'person@example.com', { redirectTo: AUTH_CALLBACK_URL }]);
});

test('password update and sign-out use the expected Supabase operations', async () => {
  const { client, calls } = createClient();
  const service = createAuthService(client);
  const user = await service.completePasswordReset('new-password-123');
  await service.signOut();
  assert.equal(user.id, 'user-1');
  assert.deepEqual(calls, [
    ['updateUser', { password: 'new-password-123' }],
    ['signOut', { scope: 'local' }],
  ]);
});

test('session lookup and auth subscription are exposed and unsubscribe correctly', async () => {
  const { client, calls } = createClient();
  const service = createAuthService(client);
  const session = await service.getCurrentSession();
  const callback = () => {};
  const subscription = service.subscribeToAuthChanges(callback);
  assert.equal(session.access_token, 'session-token');
  assert.equal(calls[1][0], 'onAuthStateChange');
  assert.equal(calls[1][1], callback);
  subscription.unsubscribe();
  assert.deepEqual(calls[2], ['unsubscribe']);
});
