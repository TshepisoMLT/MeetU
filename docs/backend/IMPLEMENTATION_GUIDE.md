# MeetU Backend Implementation Guide

**Target:** `TshepisoMLT/MeetU`  
**Client:** Expo + React Native + TypeScript + Expo Router  
**Identity:** Supabase Auth only  
**Backend:** Supabase PostgreSQL, RLS, Storage, Edge Functions and selected Realtime  
**Delivery:** Incremental, migration-driven and security-first

This guide applies to the current repository, not an earlier Clerk-based design. Do not implement Clerk, a third-party JWT bridge or a parallel authentication system.

## 1. Non-negotiable implementation rules

1. Inspect the current repository and live Supabase state before changing either.
2. Preserve existing UI, feature boundaries and approved product decisions.
3. Use Supabase Auth as the sole identity provider.
4. Use the authenticated Supabase Auth user UUID as the canonical identity for owned application records.
5. Enforce authorization in PostgreSQL RLS and constraints, not only in the app.
6. Keep service-role/secret keys and database credentials server-side.
7. Use migration-driven schema changes and test from a clean database.
8. Build only the currently approved feature scope.
9. Verify every import after moving or creating files; run typecheck, lint and tests.
10. Never report a check as passed unless it was executed and its output inspected.

## 2. Existing repository baseline

The application already contains a shared Supabase client, Supabase Auth screens/session handling/route protection, a cursor-based `FeedDataSource` contract, a demo feed adapter and fixtures, and a feed hook responsible for pagination, refresh, deduplication and loading/error state.

The feed UI consumes hydrated `FeedPost` values. Keep that presentation contract stable while introducing a remote data source. Do not move demo fixtures into the hosted database.

The new development Supabase project was provisioned separately. At baseline inspection it contained no application tables, migrations or Edge Functions. Recheck the project before any schema change because hosted state can change independently of Git.

## 3. Delivery sequence

| Increment | Scope | Exit criteria |
|---|---|---|
| A | Architecture/docs/environment alignment | No Clerk instructions; safe env template; project config and ownership documented |
| B | Home feed data contract | Agreed schema, field mapping, ownership, visibility and authorization matrix |
| C | Database foundation | Migration(s), constraints, RLS, grants and positive/negative database tests |
| D | Supabase feed adapter | Implements existing `FeedDataSource`; stable cursor; maps rows to existing UI model |
| E | Home integration | Existing hook uses selected source; demo source remains available for tests/previews |
| F | Verification | Typecheck, lint, unit/database tests, import audit and device/network checks |

Do not combine unrelated backend domains into these increments.

## 4. Home feed contract: decisions required before schema

The current client model supports text, image and video posts. It displays author details, timestamps, like/repost/comment counts, current-user liked/reposted/bookmarked state, comments and media metadata.

Before creating tables or policies, specify:
- Profile fields required by the feed and whether public profile data is separated from private settings.
- Whether feed content is public, follower-only or mixed in the first release.
- Whether blocked and muted relationships affect feed eligibility in this increment.
- Whether the first backend increment is read-only or includes like, repost, bookmark and comment mutations.
- Which media are public versus private and how Storage objects are authorized.
- Stable chronological ordering and cursor semantics.
- Whether counts are computed from relationship tables or maintained by trusted database logic.

Do not infer authorization rules from UI visibility. If a product rule is unresolved, record it as a blocker rather than writing a permissive policy.

## 5. Database design and security gate

For every table in an exposed schema:
- Enable RLS.
- Grant only required SQL privileges to `anon` and/or `authenticated`.
- Write explicit SELECT, INSERT, UPDATE and DELETE policies as required.
- Derive ownership from `auth.uid()`, not a request payload.
- Protect server-managed fields from client mutation.
- Add foreign keys, check constraints and unique constraints for durable invariants.
- Index actual feed filter/order/join paths.
- Test anonymous access, owner access and cross-user denial.
- Review Storage policies separately from table policies.
- Avoid views that bypass RLS; use security-invoker behavior where views are needed and supported.
- Review privileged function execution rights and search path.

Database tests must include anonymous, User A and User B contexts. A successful owner query alone is not sufficient.

## 6. Feed adapter integration gate

Implement the adapter under the existing Feed feature service boundary after the schema is approved. It must:
- Implement the existing `FeedDataSource.getPage({ cursor, pageSize })` interface.
- Use the shared Supabase client and active authenticated session.
- Return the existing `FeedPage` and hydrated `FeedPost` shape.
- Use stable cursor pagination with deterministic ordering.
- Avoid N+1 profile, media and engagement queries.
- Map database nullability and enums safely; do not cast unvalidated rows blindly.
- Preserve refresh, deduplication, pagination, loading and error behavior in the existing hook.
- Keep the demo adapter usable for fixtures and tests.
- Never silently fall back to demo data in production after a backend error.

## 7. Verification and definition of done

For each increment:
- Run `pnpm typecheck`.
- Run `pnpm lint`.
- Run `pnpm test`.
- Run database migration and RLS tests where applicable.
- Verify every changed import path and check for stale references.
- Review the diff for secrets, generated artifacts and accidental scope expansion.
- Update this guide and architecture documentation when behavior changes.
- Record unverified hosted/device behavior explicitly.

An increment is not complete while authorization behavior, failed network states or migration reproducibility remain untested.

## 8. Operational boundaries

- Never apply schema changes to production as an experiment.
- Use the local Supabase stack for repeatable schema/test work where the environment supports Docker.
- Review current Supabase CLI documentation before deploy/push commands; CLI flags and remote-target defaults can change.
- Keep staging/production project IDs and secrets out of committed client configuration.
- Backups, restore tests, monitoring and incident procedures are release-hardening work; do not claim readiness without evidence.

## 9. Current next step

The Home feed visibility and mutation scope have been agreed. The initial profile/post/media-metadata and interaction schema is applied to the development Supabase project. Its RLS test script currently passes 26 checks against that project. The canonical contract is [HOME_FEED_CONTRACT.md](./HOME_FEED_CONTRACT.md).

Next: implement the typed `SupabaseFeedDataSource` and interaction service, integrate them through the existing `FeedDataSource` boundary, and retain the demo adapter for fixtures. Keep post publishing and Storage upload disabled until their separate authorization and media lifecycle contracts are implemented. Run the repository's TypeScript, lint and unit-test scripts in the project environment before considering the mobile integration complete.
