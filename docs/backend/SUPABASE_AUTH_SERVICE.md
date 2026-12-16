# Supabase Auth Service

MeetU uses Supabase Auth as its only authentication provider. The Expo client calls Supabase Auth directly through the shared client in `src/lib/backend/supabase.ts`.

## Implemented client operations

The typed service in `src/lib/backend/auth.ts` provides:

- Email/password registration.
- Email/password sign-in.
- Resending the sign-up confirmation email.
- Requesting a password-reset email.
- Completing a password reset after the recovery callback.
- Device-local sign-out.
- Reading the current session and subscribing to Auth state changes.

All email links use the registered callback URL:

```text
meetu://auth/callback
```

The callback route is implemented in `app/auth/callback.tsx`. The Expo app scheme is declared in `app.json`.

## Required Supabase project settings

In Supabase Dashboard → Authentication:

1. Under URL Configuration, allowlist `meetu://auth/callback` in Additional Redirect URLs.
2. Under Sign In / Providers, confirm Email is enabled.
3. Keep email confirmation enabled for the development and production environments unless the product owner explicitly approves a different policy.
4. Confirm the email confirmation and password recovery templates use Supabase's redirect target. When a custom template is configured, use `{{ .RedirectTo }}` for the destination when the client passes `emailRedirectTo` / `redirectTo`.

The repository integration cannot read or modify hosted Auth provider settings. Verify these settings in the dashboard.

## Important flow behavior

- With email confirmation enabled, registration normally returns no active session. The UI must show a check-your-email state rather than navigating into the authenticated app.
- The confirmation link returns to the callback route, which exchanges the token/code and persists the session.
- A password-reset link establishes a recovery session. The app must then collect a new password and call `completePasswordReset`. The password-reset UI has not yet been built.
- Sign-out is scoped to the current device.
- The service normalizes email addresses and maps Auth errors to non-sensitive user-facing messages. It does not log credentials or tokens.

## Not included yet

- Registration, login, email-verification, and password-reset screens.
- An authenticated route guard and app-wide session provider.
- Social sign-in providers.
- Database profile provisioning, profile tables, or RLS policies.
- End-to-end testing against real email delivery and physical iOS / Android devices.

These are separate follow-up implementation steps. Do not create profile tables or broaden the database schema as part of authentication-only work.
