# Authentication testing

## Test strategy

The authentication service is tested with Node's built-in test runner and a mocked Supabase Auth client. Tests never call the hosted MeetU Supabase project and do not need credentials, seeded users, or network access.

Run locally:

```sh
pnpm test
```

Run with coverage when supported by the installed Node version:

```sh
node --test --experimental-test-coverage
```

## Covered behaviour

- Email normalization and validation before network calls.
- Password presence validation.
- Signup payload, callback URL, and confirmation-required result.
- Password sign-in payload.
- Safe mapping of invalid credentials, unconfirmed email, and rate limiting.
- Resending signup confirmation.
- Password-reset email callback.
- Password update.
- Local-device sign-out scope.
- Session retrieval and auth subscription cleanup.

## Test boundaries

These are deterministic service unit tests. They do not prove hosted email delivery, Supabase dashboard configuration, actual email-link delivery, native iOS/Android deep linking, or end-to-end navigation on a device. Those require a separate integration/E2E stage using isolated test accounts and a local or dedicated non-production Supabase environment.

Never place a Supabase service-role key or production user credentials in the test suite.
