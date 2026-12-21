# MeetU Backend Architecture

**Status:** Current architecture baseline  
**Client:** Expo + React Native + TypeScript + Expo Router  
**Backend:** Supabase  
**Identity provider:** Supabase Auth only  
**Database:** Supabase PostgreSQL with Row Level Security (RLS)

This document is the source of truth for MeetU backend boundaries. Older Clerk-based guidance has been removed because it conflicts with the approved architecture.

## Current feature contract

The first interactive Home feed schema, visibility rules, RLS matrix and verification scope are defined in [HOME_FEED_CONTRACT.md](./HOME_FEED_CONTRACT.md). The database migrations are under `supabase/migrations/`.

## Architecture decisions

- Supabase Auth is the only authentication and identity provider. Do not add Clerk or a second auth system.
- Supabase owns authentication, PostgreSQL, RLS, Storage, selected Realtime use cases and Edge Functions.
- The authenticated Supabase Auth user UUID is the canonical identity key for user-owned application records.
- The Expo app may use only the project URL and publishable key. Secret/service-role keys, database passwords and provider secrets stay server-side.
- RLS and database constraints enforce authorization and integrity. Client-side checks are presentation only.
- Schema changes are migration-driven and reviewed in Git.
- Use direct Supabase access when RLS and constraints fully enforce an operation. Use PostgreSQL functions for transaction-bound invariants and Edge Functions for trusted orchestration, external integrations, secrets or abuse controls.
- Do not introduce a separate Node/Express API or microservices without an approved architectural decision.
- Implement only product scope approved for the current release.

## System boundaries

| Layer | Owns | Must not own |
|---|---|---|
| Expo app | UI, navigation, local state, client-side validation and user feedback | Privileged authorization, secrets or trusted ownership |
| Supabase Auth | Credentials, sessions, identity lifecycle and authenticated identity | Social graph and post content |
| PostgreSQL | Durable records, relationships, constraints and transactions | UI presentation state |
| RLS | Row-level read/write authorization | Product presentation |
| Storage | Media objects and object-level access policies | All media business rules by itself |
| Edge Functions | Trusted workflows, webhooks, external providers and privileged operations | Unvalidated client authority |
| Realtime | Approved live updates for authorized subscribers | Durable source of truth |

## Trust and authorization rules

1. Treat the mobile client as untrusted; requests can be modified or replayed.
2. Authentication establishes identity, not permission to access every record.
3. Use the verified Supabase Auth identity (`auth.uid()`) for ownership checks.
4. Never trust client-supplied owner IDs, roles, visibility, moderation state or engagement counts.
5. Enable RLS on every table in an exposed schema and write explicit policies for each operation.
6. Keep private data and owner-only records inaccessible to anonymous users and other accounts.
7. Do not use user-editable metadata as an authorization source.
8. Treat views, SQL functions, triggers and Storage policies as security-sensitive code and test them explicitly.
9. Avoid `SECURITY DEFINER`; when genuinely required, isolate the function, restrict execution and review its privilege boundary.
10. Do not expose secret keys in `EXPO_PUBLIC_*`, source control, logs or client bundles.

## Domain boundaries

The product domain inventory includes profiles, posts, post media, comments, reactions, follows, stories, conversations, messages, notifications and moderation/reporting. This inventory is not permission to build all domains in one increment.

The first active backend objective is the Home feed vertical slice. Its minimum dependencies must be agreed and implemented incrementally. Do not create unrelated domain tables pre-emptively.

## Data and API conventions

- Use UUID primary keys unless a documented reason requires otherwise.
- Use `timestamptz` for persisted timestamps.
- Define foreign keys, deletion behavior, nullability, check constraints and unique constraints explicitly.
- Normalize relationships rather than copying mutable profile data into posts.
- Derive engagement counts from authoritative records or trusted database logic; never accept client-supplied counts.
- Use stable cursor pagination with deterministic ordering, such as `(created_at, id)`.
- Return only fields required by the client and avoid N+1 queries.
- Validate inputs at trust boundaries. TypeScript types do not replace runtime validation or database constraints.
- Generate and maintain TypeScript database types from the migration-backed schema.

## Environments and secrets

Use separate development, staging and production Supabase environments when provisioned. Configure the active development project in the developer's local `.env`; do not commit live project-specific values to `.env.example`.

The template contains placeholders only. Keep `.env` and other real environment files ignored by Git. Publishable keys are intended for client use when RLS is correctly configured. Secret/service-role keys and database credentials must never enter the Expo bundle.

## Migrations and verification

- Treat `supabase/migrations` as the version-controlled schema history.
- Create migrations using the installed Supabase CLI's documented workflow; do not invent migration timestamps or filenames.
- Test migrations from a clean local database before applying them to a hosted environment.
- Inspect migration history and run Supabase security/performance checks after schema changes.
- Test anonymous access and cross-user access, not only successful owner access.
- Never claim a migration, test, deployment or security review passed unless its output was inspected.

## Current implementation status

- Supabase Auth client integration and authentication screens exist in the Expo app.
- Hosted email delivery, real device deep-link behavior and session persistence still require environment/device verification.
- The new development Supabase project is provisioned and healthy.
- The project baseline was empty at last inspection: no application tables, migrations or Edge Functions.
- No production profile/feed schema or RLS policies have been implemented yet.
- The feed currently uses local demo fixtures; no Supabase feed adapter has been verified.

See [SUPABASE_AUTH.md](./SUPABASE_AUTH.md) for mobile auth and [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for the staged delivery plan.
