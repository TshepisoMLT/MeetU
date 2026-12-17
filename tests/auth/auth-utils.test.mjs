import assert from 'node:assert/strict';
import test from 'node:test';

import {
  hasPassword,
  mapAuthErrorCode,
  normalizeEmailOrNull,
} from '../../src/lib/backend/auth-utils.mjs';

test('normalizes valid email addresses', () => {
  assert.equal(normalizeEmailOrNull('  Person.Example@Example.COM  '), 'person.example@example.com');
});

test('rejects empty and malformed email addresses', () => {
  for (const email of ['', '   ', 'missing-at.example.com', 'person@', '@example.com', 'person @example.com']) {
    assert.equal(normalizeEmailOrNull(email), null, email);
  }
});

test('accepts non-empty passwords without imposing undocumented password policy', () => {
  assert.equal(hasPassword('password'), true);
  assert.equal(hasPassword(' '), true);
  assert.equal(hasPassword(''), false);
});

test('maps Supabase credential errors to safe application codes', () => {
  assert.equal(mapAuthErrorCode('invalid_credentials'), 'invalid_credentials');
  assert.equal(mapAuthErrorCode('user_not_found'), 'invalid_credentials');
  assert.equal(mapAuthErrorCode('email_not_confirmed'), 'email_not_confirmed');
});

test('maps password and rate-limit errors', () => {
  assert.equal(mapAuthErrorCode('weak_password'), 'weak_password');
  assert.equal(mapAuthErrorCode('password_too_short'), 'weak_password');
  assert.equal(mapAuthErrorCode('over_email_send_rate_limit'), 'rate_limited');
  assert.equal(mapAuthErrorCode('over_request_rate_limit'), 'rate_limited');
});

test('maps unknown and missing provider codes to a generic failure', () => {
  assert.equal(mapAuthErrorCode('unexpected_provider_error'), 'unknown');
  assert.equal(mapAuthErrorCode(null), 'unknown');
  assert.equal(mapAuthErrorCode(undefined), 'unknown');
});
