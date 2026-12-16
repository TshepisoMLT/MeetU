# Supabase Auth deep linking

MeetU registers the meetu URL scheme in app.json. Supabase Auth redirects for
email confirmation, password recovery, and future OAuth flows must return to:

    meetu://auth/callback

## Supabase dashboard configuration

In Authentication > URL Configuration, add this exact URL under
Additional Redirect URLs:

    meetu://auth/callback

Do not replace the project's Site URL with this mobile callback. Keep the
Site URL as the canonical HTTPS website URL when one is configured.

## App callback handling

The Expo Router route app/auth/callback.tsx receives the incoming URL using
Expo Linking. The shared handler in src/lib/backend/auth-callback.ts
validates the callback scheme and route before exchanging credentials.

It supports:

- Email confirmation and other email OTP token hashes using
  supabase.auth.verifyOtp.
- PKCE authorization codes using supabase.auth.exchangeCodeForSession.
- Access and refresh token pairs using supabase.auth.setSession.

The Supabase client persists the resulting session using the existing
AsyncStorage configuration. Callback tokens are not logged.

## Password recovery

A recovery link is verified and establishes the recovery session. The
dedicated password reset form and password update action are intentionally
not part of this change; they must be implemented before enabling the
end-to-end password recovery experience.

## Development and release notes

- A custom URL scheme requires a native development build or standalone app;
  Expo Go does not provide a reliable test of the installed app's custom
  scheme callback.
- After changing URL schemes, rebuild the native app.
- Configure the redirect URL in the Supabase dashboard before sending
  confirmation or recovery emails with this callback.
- Test both cold-start (app closed) and warm-start (app already open)
  callback delivery on iOS and Android.

## Security notes

- Never log callback URLs, token hashes, access tokens, or refresh tokens.
- Only the meetu://auth/callback route is accepted by the handler.
- The mobile app uses the Supabase publishable key. Never place a Supabase
  secret or service-role key in the Expo bundle.
