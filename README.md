# MeetU Mobile

MeetU is a cross-platform social application built with Expo and React Native. This repository contains the mobile client and its frontend foundation.

## Current scope

The current milestone includes the mobile UI foundation (navigation, reusable components, the central theme system, and NativeWind integration) plus email/password authentication backed by Supabase Auth. Supabase Auth is the sole authentication provider. Database-backed social features, file storage, realtime messaging and server-side functions remain follow-up work.

## Technology stack

- Expo SDK 58
- React Native 0.88
- React 19
- TypeScript 6
- Expo Router (file-based navigation)
- NativeWind 5 release candidate with Tailwind CSS 4
- React Native Reanimated and Worklets
- Supabase Auth (email/password authentication and persistent sessions)
- Lucide React Native icons
- Inter font family
- pnpm

> NativeWind 5 is currently a release candidate. The project pins the release-candidate package pair compatible with the Expo SDK 58 / React Native 0.88 toolchain; review the NativeWind release notes before upgrading.

## Repository structure

~~~text
app/
  (tabs)/
    _layout.tsx       # Primary tab navigation
    index.tsx         # Home
    discover.tsx
    messages.tsx
    settings.tsx
  _layout.tsx         # Root providers and stack
  compose.tsx
  conversation.tsx
  create.tsx
  message-requests.tsx
  profile.tsx
assets/
  images/             # App icons and image assets
docs/
  STORIES_SPEC.md
  ...                 # Product and architecture documentation
src/
  components/
    navigation/
    ui/
  features/
    settings/
  theme/
    ThemeProvider.tsx
    useTheme.ts
    themes/
    tokens/
  data/
  lib/
  types/
  utils/
tests/
  unit/
  integration/
  e2e/
~~~

## Prerequisites

- Node.js 22 LTS or a version supported by the installed Expo SDK.
- pnpm (use the version configured by the repository's package manager metadata when available).
- Expo Go on a compatible Android or iOS device, or an Android/iOS development environment.

## Installation

~~~bash
pnpm install
~~~

## Development

Start the Expo development server:

~~~bash
pnpm start
~~~

Platform shortcuts:

~~~bash
pnpm android
pnpm ios
pnpm web
~~~

For Expo Go, install Expo Go on the device, run pnpm start, then scan the QR code. Keep the phone and development machine on the same network, or use the Expo CLI tunnel option when local-network discovery is unavailable.

NativeWind and native dependency changes require a fresh Metro start. Use npx expo start --clear after changing bundler or CSS configuration. Rebuild a development client when native dependencies or native app configuration change; Expo Go cannot load arbitrary native modules.

## NativeWind conventions

- Use className for straightforward layout, spacing, sizing and flexbox.
- Use the central theme provider for runtime light/dark colours.
- Use dynamic style values for theme-dependent colours, calculated values and complex state.
- Do not introduce feature-local colour palettes or duplicate semantic tokens.
- Keep the root stylesheet imported once from app/_layout.tsx.

## Theme architecture

The theme foundation lives in src/theme:

- ThemeProvider persists the user's System / Light / Dark preference.
- useTheme exposes the selected preference and resolved theme.
- themes/light.ts and themes/dark.ts map the shared Palette 6 palette to semantic colour roles.
- tokens/ centralises colours, typography, spacing, radius, dimensions and elevation.
- Inter is the application font family; Lucide React Native is the approved icon library.

Use semantic roles such as background, surface, textPrimary, textSecondary, border and icon rather than hard-coded colours in feature components.

## Quality checks

~~~bash
pnpm typecheck
pnpm lint
pnpm test
npx expo-doctor
~~~

Run the checks before opening a pull request. Android and iOS runtime behaviour still needs verification in Expo Go or a development build on real devices/simulators.

## Environment files

Local environment files are ignored by Git. If a future feature requires local configuration, copy .env.example to .env and use placeholder variable names only in the example file. Never commit API keys, access tokens, signing credentials or other secrets.

## Backend engineering documentation

The target backend architecture, domain model, security requirements, testing strategy and implementation roadmap are documented in [the backend engineering specification](docs/backend/README.md). This is an architecture baseline; backend integrations and implementation remain a separate milestone.

## Backend integrations

Supabase Auth is integrated as MeetU's sole authentication provider. The implemented email/password flows include account registration, sign-in, email-confirmation resend, password recovery and update, sign-out, session lookup, and auth-state subscription. The Supabase client persists sessions using AsyncStorage.

Supabase PostgreSQL data access for social features, Row Level Security policies for product data, Storage, Realtime and Edge Functions are not yet implemented. Do not add Clerk or another authentication provider.
