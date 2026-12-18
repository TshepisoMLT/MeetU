# Supabase Auth integration

**Status:** Implemented in the mobile client; hosted/device verification remains required.  
**Identity provider:** Supabase Auth only. Clerk is not part of the MeetU authentication architecture.

## Client configuration

Copy `.env.example` to `.env` and configure:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Only the Supabase project URL and publishable key belong in the Expo client. Never put a Supabase secret/service-role key in an `EXPO_PUBLIC_*` variable or the mobile repository.

The client is initialized in `src/lib/backend/supabase.ts`. It persists sessions with AsyncStorage. `AuthProvider` subscribes to auth-state changes and starts/stops token auto-refresh as the native app moves between foreground and background.

## Routes and flows

- `/(auth)`: welcome screen
- `/(auth)/sign-up`: email/password registration
- `/(auth)/verify-email`: resend confirmation email
- `/(auth)/sign-in`: email/password sign-in
- `/(auth)/recover`: request password reset and set a new password
- `/auth/callback`: validates the `meetu://auth/callback` deep link and exchanges the returned token/code
- `/(tabs)`: protected application routes

The root index route redirects to the auth welcome screen when no session exists and to the tabs when a session is restored. The tabs layout also checks the session, so route access is not controlled only by the initial redirect. Settings logout calls Supabase Auth sign-out with local-device scope.

## Supabase Dashboard configuration

Register `meetu://auth/callback` in the Supabase Auth redirect URL allow-list for the development project. Configure the email confirmation and password recovery templates to use the same callback URL. Keep production redirect URLs environment-specific.

## Tests

The auth service is dependency-injected and unit-tested with mocked Supabase clients. The tests cover input validation, email normalization, sign-up, sign-in, confirmation resend, password recovery, password update, local sign-out, session retrieval, subscription cleanup, and safe error mapping.

These tests do not prove hosted email delivery, real Supabase session persistence, actual redirect delivery, or physical iOS/Android deep-link behaviour. Those still require testing against the development Supabase project and a device build.

## Security and scope boundaries

- Supabase Auth is the only identity provider; do not add a parallel Clerk/Supabase Auth system.
- The mobile app uses only the publishable key. Privileged keys remain server-side.
- A valid session establishes identity; it does not automatically authorize access to application data.
- This authentication increment does not create profile tables, database migrations, RLS policies, Storage policies, or Edge Functions. Those must be designed and tested before introducing persistent social data.
