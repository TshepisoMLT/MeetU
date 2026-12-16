# Supabase mobile client setup

MeetU uses Supabase as its unified backend platform. The Expo client uses
`@supabase/supabase-js` directly; Supabase Auth owns authentication and
session lifecycle.

## Local configuration

1. Copy `.env.example` to `.env`.
2. Keep `.env` local. It is ignored by Git.
3. Restart Expo with a clean Metro cache after changing environment variables:

   ```sh
   pnpm exec expo start --clear
   ```

The public environment variables are:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

These values are included in the mobile bundle by design. Never use a Supabase
secret key or legacy service-role key in an Expo `EXPO_PUBLIC_*` variable.

## Client and session behaviour

The shared client is exported from `src/lib/backend/supabase.ts`. It stores
the Supabase Auth session in AsyncStorage, persists sessions between app
launches, refreshes tokens automatically, and disables browser URL session
detection because this is a native/mobile client.

## Security boundary

A publishable key identifies the project; it does not authorize access to
application data by itself. Before exposing any tables or storage objects,
configure least-privilege grants and Row Level Security policies. Never trust
client-supplied user IDs, ownership fields, roles, or moderation state.
Privileged keys belong only in trusted server-side environments such as
Supabase Edge Functions.

## Scope of this setup

This change establishes the shared client and environment configuration only.
It does not create database tables, authentication screens, OAuth providers,
Storage buckets, RLS policies, or Edge Functions.
