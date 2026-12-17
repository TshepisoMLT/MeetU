# Supabase Auth Integration

MeetU uses Supabase Auth as its only authentication provider. The Expo client calls Supabase Auth through the shared client in `src/lib/backend/supabase.ts`.

## Authentication service

The typed service in `src/lib/backend/auth.ts` provides:

- Email/password registration and sign-in.
- Resending the sign-up confirmation email.
- Requesting a password-reset email.
- Completing a password reset after the recovery callback.
- Device-local sign-out.
- Reading the current session and subscribing to Auth state changes.

All email links use the registered callback URL:

```text
meetu://auth/callback
```

The callback route is `app/auth/callback.tsx`; the app scheme is declared in `app.json`.

## Implemented screens and routing

| Screen | Route | Responsibility |
|---|---|---|
| Splash / session check | `app/index.tsx` | Resolves the persisted session and routes the user. |
| Welcome | `app/(auth)/index.tsx` | Entry point for sign-in or account creation. |
| Sign in | `app/(auth)/sign-in.tsx` | Email/password sign-in. |
| Create account | `app/(auth)/sign-up.tsx` | Email/password registration. |
| Email verification | `app/(auth)/verify-email.tsx` | Explains email confirmation and supports resend. |
| Password recovery | `app/(auth)/recover.tsx` | Requests reset link and accepts a new password after callback. |

The app-wide session provider is `src/lib/backend/auth-provider.tsx`. The authenticated tab group redirects unauthenticated users to the welcome screen. Active sessions are redirected away from the regular auth screens; password recovery remains accessible while its recovery session is active.

Shared, theme-aware form components live in `src/components/auth/auth-ui.tsx`.

## Supabase project settings

In Supabase Dashboard → Authentication:

1. Under URL Configuration, allowlist `meetu://auth/callback` in Additional Redirect URLs.
2. Under Sign In / Providers, confirm Email is enabled.
3. Keep email confirmation enabled unless the product owner explicitly approves a different policy.
4. Confirm custom email templates use `{{ .RedirectTo }}` as the destination when the client passes `emailRedirectTo` / `redirectTo`.

The repository integration cannot read or modify hosted Auth provider settings. Verify these settings in the dashboard.

## Flow behavior

- With email confirmation enabled, registration normally returns no active session. The UI shows the check-your-email screen rather than navigating into the authenticated app.
- The confirmation link returns to the callback route, which verifies the link and persists the session.
- A password-reset link establishes a recovery session. The callback routes to the recovery form, which calls `completePasswordReset`.
- Successful password updates sign out the recovery session and return to sign-in.
- Sign-out is scoped to the current device.
- Errors are mapped to non-sensitive user-facing messages. Credentials and tokens are not logged.

## Scope and exclusions

This authentication-only change does not create profile tables, database migrations, RLS policies, social sign-in providers, or profile provisioning. Profile creation and onboarding remain separate product work.

## Automated tests

Run the authentication unit tests with:

```sh
pnpm test:unit
```

The current dependency-free Node test suite exercises the authentication service with a fake Supabase client. It covers:

- Sign-up payloads, email normalization, and the email-confirmation-required result.
- Sign-in payloads and returned sessions.
- Rejection of invalid input before any Supabase request.
- Mapping provider errors to non-sensitive application errors.
- Confirmation resend and password-recovery redirect URLs.
- Password updates and device-local sign-out.
- Session lookup and auth-state subscription cleanup.

These are service-level tests using a controlled fake client. They do not call the hosted Supabase project and do not prove that email delivery or real session persistence works.

## Verification still required

- Test signup, confirmation email delivery, sign-in, sign-out, password recovery, and session persistence against the hosted Supabase project.
- Test the deep-link callback on physical iOS and Android development builds.

A passing CI run does not prove hosted email delivery or device deep-link behavior.
