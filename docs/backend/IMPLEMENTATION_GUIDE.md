# MeetU Backend Implementation Guide

> **Superseded guidance:** This roadmap was originally drafted for Clerk + Supabase third-party authentication. The approved architecture now uses **Supabase Auth as the sole identity provider**. Do not execute the Clerk-specific phases, packages, JWT bridge, or dashboard setup described in this legacy roadmap. Use [SUPABASE_AUTH.md](./SUPABASE_AUTH.md) for the current implementation and remaining verification work.

> **Status:** Approved implementation roadmap pending product-owner decisions recorded below  
> **Target:** MeetU Mobile — `TshepisoMLT/MeetU`  
> **Client:** Expo + React Native + TypeScript + Expo Router  
> **Identity:** Supabase Auth  
> **Backend platform:** Supabase (PostgreSQL, Data API, Storage, Edge Functions, selected Realtime)  
> **Delivery model:** Incremental, migration-driven, security-first vertical slices

This guide is the execution plan for implementing the MeetU backend in the existing application. Work through the steps in order. Each step has an objective, implementation tasks, deliverables, and a completion gate. Do not skip a gate because a screen appears to work with mock data.

## 1. Purpose and implementation rules

The current `main` branch is an Expo mobile application with local/demo data and persistence. It does not yet contain a working Clerk/Supabase backend. This guide deliberately separates the existing UI from backend implementation so we can replace local data sources incrementally without rebuilding the application.

### Non-negotiable architecture

1. **Clerk is the only authentication and identity provider.** It owns credentials, sign-in, sign-up, MFA, sessions, and authentication lifecycle.
2. **Supabase is the application data platform.** PostgreSQL is the source of truth for MeetU profiles and social data.
3. **Do not create a second Supabase Auth sign-in system.** Configure Supabase to trust Clerk as a third-party JWT provider using the current official integration.
4. **PostgreSQL RLS is the authorization boundary** for every client-accessible table. Hiding UI controls is not access control.
5. **The Expo bundle is untrusted.** It may contain only client-safe publishable/project configuration. Never include Clerk secret keys, Supabase service-role keys, database passwords, webhook secrets, or privileged credentials in `EXPO_PUBLIC_*`.
6. **Do not add an Express/Node API or microservices by default.** Use direct Supabase access when RLS and constraints fully enforce the operation; SQL functions/triggers for transaction-bound invariants; Edge Functions for trusted orchestration, secrets, integrations, and abuse controls.
7. **Migrations are the source of schema changes.** Never make undocumented manual production schema edits.
8. **Build only approved product scope.** A domain inventory is not permission to implement every feature at once.
9. **Types are not validation.** Validate untrusted input at runtime and enforce invariants in PostgreSQL.
10. **Every phase includes negative authorization tests, documentation, and a review gate.**

### Working agreement

- Use one feature branch per implementation step or tightly related step.
- Open a pull request against `main`; do not develop directly on `main`.
- Read the relevant MeetU backend skill before each step. Use Skills 01–05 together when work crosses architecture, identity, database, integration, or operations.
- Verify current Expo, Clerk, Supabase and library versions against official documentation before implementation. Do not copy outdated SDK examples.
- Before coding, inspect the current repository and adapt this plan to the actual code. The repository may change after this guide was written.
- Record material decisions in Architecture Decision Records (ADRs). Do not silently change authentication ownership, authorization semantics, or infrastructure.
- Never claim a migration, test, deployment, backup restore, or security review passed unless it was actually run and its result inspected.

## 2. Target architecture

```text
┌────────────────────────────────────────────────────────────┐
│                  MeetU Expo mobile application              │
│  Expo Router · React Native · TypeScript · NativeWind       │
│                                                            │
│  Screens → feature hooks → domain data-access modules      │
└────────────────────────────┬───────────────────────────────┘
                             │
                 Clerk session JWT (short-lived)
                             │
              ┌──────────────▼──────────────┐
              │       Supabase client      │
              │  accessToken ← Clerk token │
              └──────────────┬──────────────┘
                             │
       ┌─────────────────────▼───────────────────────┐
       │                 Supabase                    │
       │                                              │
       │  PostgreSQL + Data API + RLS                 │
       │  Storage + Storage policies                 │
       │  SQL functions / triggers                   │
       │  Edge Functions (trusted operations)        │
       │  Realtime (only approved use cases)         │
       └──────────────────────────────────────────────┘

       Clerk owns identity and sessions.
       PostgreSQL owns application data and authorization.
```

### Where logic belongs

| Operation | Preferred location | Reason |
|---|---|---|
| Read a public profile | Expo → Supabase Data API | RLS defines public visibility |
| Update own profile fields | Expo → Supabase Data API | Ownership policy and constraints enforce it |
| Create a post | Expo → Supabase Data API | If validation and RLS fully cover the write |
| Atomically create related rows | PostgreSQL function/transaction | Preserve database invariants |
| Follow/request follow | SQL function or direct write | Choose based on atomicity and relationship rules |
| Provision profile from Clerk event | Verified webhook handler / trusted function | Must be retry-safe and server-verified |
| Send external push/email | Edge Function | Provider secrets must remain server-side |
| Upload media | Supabase Storage with Storage RLS | Object access is policy-controlled |
| Moderate/report content | Trusted workflow plus database rules | Client must not assign privileged status |
| Live conversation updates | Supabase Realtime after membership authorization | Persisted database membership is authoritative |

An Edge Function does not replace RLS. A signed-in user is not automatically authorized to access every resource.

## 3. Phase sequence at a glance

| Phase | Workstream | Exit result |
|---|---|---|
| 0 | Scope and repository baseline | Agreed MVP, risks and decisions |
| 1 | Architecture and contracts | Approved diagrams, domain model and ADRs |
| 2 | Supabase local development | Reproducible local database and migrations |
| 3 | Clerk authentication | Working mobile auth and route protection |
| 4 | Clerk–Supabase trust bridge | Verified Clerk JWT reaches Supabase |
| 5 | Database security foundation | Profiles schema, RLS and tests |
| 6 | Profile vertical slice | Real profile lifecycle end-to-end |
| 7 | Social graph | Follow, request, block and mute rules |
| 8 | Posts and feed | Persistent text posts and bounded feed |
| 9 | Media | Secure profile/post image upload and lifecycle |
| 10 | Stories | Expiring stories, audience and viewer rules |
| 11 | Messaging | Text conversations, participants and read state |
| 12 | Notifications | Durable notification records and delivery |
| 13 | Trust and safety | Reports, moderation and account lifecycle |
| 14 | Hardening and release | CI, observability, restore, staging and production readiness |

Phases 7–13 are domain slices. We will confirm their exact MVP scope before implementing each one. A feature that is not approved remains out of scope.

---

# Phase 0 — Confirm scope and establish the baseline

**Skills:** 01 and 05

### Objective

Make sure implementation starts from the actual state of the repository and an agreed first release, not assumptions.

### Tasks

1. Re-read the current `main` branch, package manifest, lockfile, Expo configuration, route tree, existing feature services and tests.
2. Identify every local/mock data source and persistence adapter that a backend implementation will replace.
3. Confirm the installed Expo SDK, React Native, TypeScript, Clerk, Supabase JS and NativeWind versions. Check official compatibility documentation before installing packages.
4. Confirm supported targets (iOS and Android), deep-link scheme, app identifiers and development environments.
5. Agree the first backend release scope. Recommended first vertical slice: **Clerk sign-in → Clerk JWT → Supabase RLS → create/read the signed-in user's profile**.
6. Decide whether the initial release includes public/private profiles, follow requests, blocks, stories, text-only messaging, notifications and moderation. Record any feature deferred to a later release.
7. Inventory data that currently exists only in demo fixtures or AsyncStorage. Do not migrate demo content into production automatically.
8. Record known product-policy questions instead of guessing.

### Deliverables

- `docs/backend/overview.md`
- MVP scope and deferred-feature list
- Current dependency/version inventory
- Local-data replacement inventory
- Initial risk register

### Completion gate

The first vertical slice, supported platforms, account/profile lifecycle and MVP domains are explicitly agreed. No production backend resources or application code are changed in this phase.

# Phase 1 — Finalize architecture, domain model and authorization contracts

**Skills:** 01, 02 and 03

### Objective

Define what data exists, who owns it, who may see/change it, and which execution boundary performs each operation.

### Tasks

1. Create a system context diagram and component diagram.
2. Define domain boundaries: identity/profile, social graph, content, stories, messaging, notifications and trust/safety.
3. Create an ERD proposal and data dictionary for approved MVP domains only.
4. Define identifiers and relationships. Store Clerk's user ID as an external identity key; do not assume a matching `auth.users` row exists.
5. Define lifecycle rules: create, update, soft-delete/hard-delete, retention, account deletion and media cleanup.
6. Create an authorization matrix for anonymous users, User A, User B, private-profile owner/follower, conversation member/non-member, and approved moderator roles.
7. Decide public/private profile behavior, follow-request rules, block/mute effects, story audiences, message-request rules and account suspension behavior.
8. Define operation contracts: caller, input validation, authorization, result, errors, pagination, idempotency, rate limits and audit requirements.
9. Decide which operations use direct Data API access, SQL functions/triggers or Edge Functions.
10. Write ADRs for material decisions, including identity provisioning, profile visibility, media access, story expiry, messaging authorization and Realtime.

### Deliverables

- `docs/backend/architecture.md`
- `docs/backend/domain-model.md`
- `docs/backend/security-model.md`
- `docs/backend/api/`
- `docs/backend/decisions/`
- Operation placement matrix
- Authorization matrix

### Completion gate

No database policy or endpoint is implemented while its ownership, visibility and lifecycle rules remain undefined. Product-owner approval is required for material product behavior.

# Phase 2 — Set up Supabase and reproducible local development

**Skills:** 01, 03 and 05

### Objective

Make database development reproducible locally and safe to review in GitHub.

### Tasks

1. Create or confirm separate Supabase projects/environments for local development, staging and production. Never use production as a developer sandbox.
2. Install and pin the Supabase CLI using the currently supported project workflow.
3. Initialize Supabase configuration in the repository (normally `supabase/config.toml`, `supabase/migrations/`, `supabase/seed.sql`, and `supabase/functions/` when needed).
4. Document local prerequisites, startup, reset, migration, test and shutdown commands.
5. Create the first baseline migration only after Phase 1's data model is approved.
6. Add deterministic, non-sensitive local seed data. Never seed real user data or secrets.
7. Add environment templates with placeholder values only. Confirm `.env*` protection and ensure real secrets are ignored.
8. Document how developers obtain client-safe project URL/publishable key and how server-side secrets are configured without committing values.
9. Ensure migrations apply from a clean local database.
10. Add a CI job that can start/reset local Supabase and validate migrations as appropriate.

### Deliverables

- Supabase local project configuration
- Ordered SQL migrations
- Seed data
- `.env.example` or equivalent safe template
- Local setup guide
- Initial database CI checks

### Completion gate

A new developer can clone the repository, configure local-only values, start Supabase, reset the database and apply all migrations from scratch. No secret is committed.

# Phase 3 — Implement Clerk authentication in Expo

**Skills:** 02 and 05

### Objective

Implement the user authentication lifecycle without introducing a second auth provider.

### Tasks

1. Verify the current Clerk Expo SDK and Expo SDK compatibility from official documentation.
2. Configure the Clerk application for the MeetU development environment.
3. Add the current supported Clerk Expo package and provider at the correct application root.
4. Configure the supported secure token cache (using the current SDK's recommended Expo SecureStore integration where applicable).
5. Configure app scheme, iOS/Android redirect URLs and deep links.
6. Implement only the approved first-release flows: sign-up, sign-in, verification, sign-out, account recovery and MFA if required.
7. Add explicit auth loading, signed-out, signed-in and error states.
8. Protect authenticated Expo Router routes. Do not render private screens/data while auth state is unresolved.
9. Handle app restart, token refresh, expired/revoked sessions and account switching.
10. Keep Clerk publishable configuration separate from secret keys.

### Tests

- Sign-up/sign-in and verification succeed on supported targets.
- Signed-out users cannot enter protected routes.
- Session persists according to supported SDK behavior.
- Sign-out removes access to protected screens and data.
- Expired/revoked sessions are handled safely.
- No secret key appears in the app bundle or logs.

### Completion gate

Clerk is the only identity/session authority and the mobile auth lifecycle works independently of Supabase data access.

# Phase 4 — Connect Clerk sessions to Supabase

**Skills:** 02, 03 and 04

### Objective

Allow PostgreSQL to authorize mobile requests using verified Clerk session claims.

### Tasks

1. Configure Clerk as a Supabase third-party authentication provider following the current official integration instructions.
2. Confirm the required JWT issuer, subject and database role claim behavior for the selected integration.
3. Create one shared Supabase client module. Do not create separate clients with inconsistent token configuration.
4. Supply the active Clerk session token through Supabase's supported `accessToken` callback.
5. Return `null` when no active Clerk session exists.
6. Do not persist a second Supabase Auth session or manually construct/forge JWTs.
7. Keep only client-safe Supabase URL and publishable key in Expo configuration.
8. Verify token refresh, sign-out and account switching are reflected in subsequent Supabase requests.
9. Test the same token flow against local and staging Supabase environments.
10. Document the exact dashboard configuration without recording secret values.

### Tests

- Anonymous request is treated as anonymous.
- Valid Clerk token is accepted and claims are available to RLS.
- Expired, malformed or revoked token is rejected.
- Token refresh changes the token used for later requests.
- Signing out removes authenticated access.
- User-supplied IDs/roles do not change the authenticated identity.

### Completion gate

A real Clerk session can make an authenticated Supabase request, and the database can identify the verified Clerk subject. No service-role key is present in Expo.

# Phase 5 — Build the database security foundation

**Skills:** 02, 03 and 05

### Objective

Establish the schema and authorization foundation before connecting feature screens.

### Tasks

1. Implement the approved identity/profile table. Use Clerk's user ID as an external identity identifier and define its type/uniqueness deliberately.
2. Define primary keys, foreign keys, delete behavior, nullability, defaults, unique/check constraints and indexes.
3. Enable RLS on every exposed table.
4. Revoke unnecessary privileges and grant only the access required by the application.
5. Write explicit SELECT/INSERT/UPDATE/DELETE policies. Use verified JWT claims and database relationships, not client-supplied ownership fields.
6. Ensure users can only create/update their own profile fields; protect server-managed fields such as moderation/account status.
7. Add policy tests for anonymous, User A, User B and privileged test identities where applicable.
8. Add negative tests for cross-user read/write/update/delete.
9. Use pgTAP/Supabase database tests for constraints, functions and RLS.
10. Generate TypeScript database types from the local schema and commit the generated output according to repository conventions.
11. Review indexes against actual query patterns; avoid speculative indexes.

### Deliverables

- Profile foundation migration
- RLS policies and grants
- Database test suite
- Generated database types
- Data dictionary updates

### Completion gate

Migrations work from a clean database; every exposed table has an explicit access strategy; cross-user and anonymous negative tests pass.

# Phase 6 — Complete the first vertical slice: user profiles

**Skills:** 02, 03 and 04

### Objective

Replace the profile-related local/demo data path with a real authenticated backend workflow.

### Tasks

1. Decide and document profile provisioning. Preferred pattern to evaluate: verified Clerk webhook with signature validation, idempotent processing and a reconciliation path. A safe first-session workflow is an alternative if justified.
2. Implement the profile provisioning handler/function if selected. Handle duplicate, delayed and out-of-order events.
3. Ensure a user cannot create a profile for another Clerk subject by changing request JSON.
4. Implement typed profile read/update data-access modules.
5. Runtime-validate profile update payloads.
6. Define which fields are user-editable and which are server-managed.
7. Integrate the existing profile UI with loading, empty, success, retry and failure states.
8. Remove the relevant mock/local profile data dependency without disturbing unrelated features.
9. Clear user-specific caches on sign-out and account switch.
10. Add end-to-end tests for a new user, returning user, profile update and unauthorized access.

### Completion gate

A new Clerk user receives exactly one application profile; the user can read/update only permitted fields on their own profile; another user cannot access private profile data.

# Phase 7 — Implement the social graph

**Skills:** 01, 02, 03, 04 and 05

### Objective

Implement the relationships that determine who can follow, view, interact with or block whom.

### Candidate entities

- `follows`
- `follow_requests`
- `blocks`
- `mutes`

Only create entities required by the approved product rules.

### Tasks

1. Finalize public/private profile behavior and follow-request transitions.
2. Define uniqueness and directional semantics for follows, blocks and mutes.
3. Decide what happens to existing follows when a block is created or removed.
4. Define whether blocked users can discover profiles, see content, interact or message.
5. Implement constraints and indexes for relationship lookups.
6. Implement RLS and, where multi-row atomicity is required, transaction-safe SQL functions.
7. Add bounded follower/following queries and pagination.
8. Integrate the relevant profile/follow UI.
9. Test both directions of every relationship and all private-profile edge cases.

### Completion gate

Relationship state cannot be forged by the client, transitions are consistent, and blocked/private-account behavior is enforced in the database.

# Phase 8 — Implement posts and the feed

**Skills:** 01, 03, 04 and 05

### Objective

Move the Home feed from demo data to persisted posts while preserving the approved UI.

### Candidate entities

- `posts`
- `post_media` (when media phase is approved)
- `comments`
- `reactions`
- `reposts`
- `bookmarks`

Do not implement all engagement types automatically. Confirm the release scope.

### Tasks

1. Define post types, content constraints, visibility, edit/delete behavior and moderation states.
2. Define how public/private profiles and blocks affect post visibility.
3. Implement post migrations, constraints, indexes and RLS.
4. Implement create/read/edit/delete operations and runtime validation.
5. Define feed ordering, stable cursor pagination and query limits. Avoid offset pagination for an unbounded feed unless justified.
6. Define whether the first feed is chronological and which accounts' posts are included.
7. Integrate the existing FlatList and feed data-source boundary with a real repository/service.
8. Add pull-to-refresh, pagination, retry and empty/error states.
9. Add idempotency or duplicate-submit protection where client retries can create duplicate writes.
10. Test cross-user access, private profiles, blocked users, deleted posts and pagination stability.

### Completion gate

Posts persist, feed queries are bounded and deterministic, and every read/write obeys visibility and ownership policies.

# Phase 9 — Implement secure media storage

**Skills:** 03, 04 and 05

### Objective

Replace local-only media references with a secure upload and delivery lifecycle.

### Tasks

1. Decide public versus private access separately for profile images and post media. Default to private until product requirements explicitly justify public delivery.
2. Define bucket names, object path convention, size limits, allowed formats and retention.
3. Implement Storage RLS policies tied to authenticated ownership and the relevant domain resource.
4. Implement upload lifecycle: request, upload, validate, persist metadata, publish, cancel and cleanup.
5. Validate MIME type, extension, size and ownership server-side where required; client metadata is untrusted.
6. Store object paths and metadata in PostgreSQL, not binary data in rows.
7. Use signed URLs or approved public delivery according to the access model.
8. Handle retries, orphaned uploads, deletion and account removal.
9. Add tests for cross-user object reads, overwrites and deletes.
10. Add image/video processing or moderation only if required by the approved release.

### Completion gate

Only authorized users can upload, read, replace and delete media; no private media is made public for convenience; orphan cleanup is documented.

# Phase 10 — Implement Stories

**Skills:** 01–05 as applicable

### Objective

Replace local story persistence with a backend lifecycle while preserving the existing Stories UX.

### Tasks

1. Confirm story duration, expiry semantics, audience rules and whether multiple story items per user are allowed.
2. Define story metadata, media references, viewer records and lifecycle states.
3. Define how public/private profiles, follow relationships and blocks affect story visibility.
4. Implement migrations, constraints, indexes and RLS.
5. Decide whether expiry is enforced at read time, by scheduled cleanup, or both. Never rely only on a client timer.
6. Implement secure media upload using Phase 9's storage policies.
7. Implement create, list, view and delete operations.
8. Define whether and when a story view is recorded; make duplicate view writes safe.
9. Integrate the existing Add Story, own-story, story viewer and editor flows.
10. Test expired stories, audience restrictions, blocked users, deletion and time-bound behavior.

### Completion gate

Expired or unauthorized stories cannot be retrieved through direct API calls, and story visibility is enforced independently of the UI.

# Phase 11 — Implement messaging

**Skills:** 01–05

### Objective

Replace local conversation persistence with secure, persisted text messaging.

### Initial scope

Start with the approved text-first messaging release. Do not add attachments, voice/video calling, end-to-end encryption or advanced delivery features unless separately approved.

### Candidate entities

- `conversations`
- `conversation_members`
- `messages`
- `message_receipts` (only for agreed read/delivery semantics)
- message request state if required by product rules

### Tasks

1. Define one-to-one and group conversation creation rules.
2. Define who can create conversations and who can add/remove participants.
3. Define message request behavior and who may message whom.
4. Enforce conversation membership through persisted relationships and RLS.
5. Implement message persistence before adding Realtime delivery.
6. Define stable message ordering, pagination, edit/delete policy and read-state semantics.
7. Add idempotency for send retries so network retries do not create duplicate messages.
8. Integrate conversation list and thread UI with real data.
9. Add Realtime only after authorization is verified. Private channel names alone are not security.
10. On reconnect, backfill from persisted messages; handle duplicate events and out-of-order delivery.
11. Test User A/B access, non-members, removed members, blocked users and group membership changes.

### Completion gate

Only persisted participants can read a conversation or its messages. Message history remains correct after reconnect, and realtime events cannot bypass database authorization.

# Phase 12 — Implement notifications

**Skills:** 01, 03, 04 and 05

### Objective

Create durable notification records before adding external push delivery.

### Tasks

1. Define notification event types and recipient rules.
2. Define which actions generate notifications and how duplicates are prevented.
3. Create notification records with recipient ownership, read state and timestamps.
4. Apply RLS so users can only read/update their own notification state.
5. Implement bounded pagination and mark-read behavior.
6. Add Edge Function/provider integration for push notifications only after the in-app notification model is stable.
7. Store provider credentials only in server-side secrets.
8. Make webhook/provider delivery retry-safe and idempotent.
9. Define user preferences, quiet hours and notification revocation only if included in scope.
10. Test duplicate events, retries, invalid recipients and cross-user reads.

### Completion gate

In-app notifications are durable and private; external delivery failures do not corrupt notification state.

# Phase 13 — Implement trust, safety and account lifecycle

**Skills:** 01–05

### Objective

Ensure MeetU can respond to abuse, user reports and account lifecycle events safely.

### Tasks

1. Define reportable entities and report reasons.
2. Define moderation states and who may apply them.
3. Define moderator/admin identity and privilege assignment outside client-controlled fields.
4. Implement report submission and status visibility.
5. Implement trusted moderation operations with audit records.
6. Define suspension, deletion, export and retention behavior.
7. Ensure blocked/muted users and removed content are handled consistently across feed, stories and messaging.
8. Define Clerk account deletion coordination with application data and Storage cleanup.
9. Add abuse controls and rate limits for sensitive operations.
10. Test unauthorized moderator actions and lifecycle edge cases.

### Completion gate

No client can self-assign moderation privileges, privileged actions are auditable, and account deletion/retention behavior is documented and tested.

# Phase 14 — Security, CI/CD, observability and production readiness

**Skills:** 05, with 02–04 as required

### Objective

Prove that the backend can be tested, deployed, monitored, recovered and operated safely.

### Security checklist

- [ ] Clerk is the only identity/session authority.
- [ ] Supabase third-party JWT integration is verified in staging.
- [ ] RLS is enabled on every exposed table.
- [ ] Storage policies are explicit for every bucket.
- [ ] Negative cross-user and anonymous tests pass.
- [ ] No service-role key, Clerk secret, database password or webhook secret is in the mobile bundle or Git history.
- [ ] Edge Functions validate input, authenticate and authorize independently.
- [ ] Webhook signatures are verified and duplicate events are safe.
- [ ] Rate limits and abuse controls exist for sensitive actions.
- [ ] Logs exclude tokens, secrets, verification codes and private message bodies.
- [ ] User-specific caches are cleared on sign-out/account switch.
- [ ] Dependency and secret scanning are enabled where supported.

### CI checklist

1. Install dependencies using the repository's package manager and frozen lockfile.
2. Run formatting/lint checks.
3. Run TypeScript checks.
4. Run unit and contract tests.
5. Start/reset local Supabase where required.
6. Apply migrations from a clean database.
7. Run pgTAP/database tests and Supabase lint checks.
8. Test Edge Functions and application integration where credentials are safely available.
9. Run Expo checks/build validation appropriate to the repository.
10. Require review for migrations, RLS, auth and secret-handling changes.

### Operations checklist

- [ ] Structured logs include request/correlation IDs but no sensitive payloads.
- [ ] Error tracking and release markers are configured.
- [ ] Database performance and slow queries are monitored.
- [ ] Edge Function latency/error rates are monitored.
- [ ] Auth, Storage and Realtime failures are observable.
- [ ] Backup frequency and retention are documented.
- [ ] Point-in-time recovery capability is understood and configured where available.
- [ ] Restore procedure has been exercised in a non-production environment.
- [ ] RPO and RTO are agreed.
- [ ] Credential rotation and incident-response runbooks exist.
- [ ] Migration deployment and rollback/forward-fix strategy is documented.

### Safe deployment order

1. Review migrations and backward compatibility.
2. Deploy additive schema changes first.
3. Deploy Edge Functions and server-side configuration.
4. Apply required Clerk/Supabase dashboard configuration.
5. Deploy a compatible mobile release.
6. Backfill data if required.
7. Verify critical user journeys and authorization.
8. Remove deprecated schema only in a later release after compatibility is confirmed.

Never run destructive production migrations automatically without an explicit release control and recovery plan.

### Completion gate

CI validates application and database changes; security tests pass; staging journeys work; monitoring and recovery procedures are documented; restore has been tested; no unresolved critical/high security issue remains without explicit risk acceptance.

---

## 4. Required implementation pattern for every feature

Use this sequence for each feature branch:

1. **Inspect:** read current feature code, existing contracts and relevant backend skills.
2. **Specify:** document user journey, data model, visibility, lifecycle and error behavior.
3. **Authorize:** write the authorization matrix and negative test cases before implementation.
4. **Migrate:** create reviewed SQL migrations, constraints, indexes, RLS and Storage policies.
5. **Generate types:** regenerate database types from the migrated local schema.
6. **Implement trusted logic:** use SQL functions or Edge Functions only where the architecture requires them.
7. **Integrate:** add typed data-access modules and connect the existing Expo UI.
8. **Validate:** runtime-validate inputs; handle loading, empty, error, retry and offline states.
9. **Test:** unit, database/RLS, integration and end-to-end tests as appropriate.
10. **Document:** update architecture, API contracts, data dictionary and operational notes.
11. **Review:** inspect the diff for secrets, unsafe grants, policy gaps, unbounded queries and unrelated UI changes.
12. **Merge:** merge only after CI and required review pass.

## 5. Definition of done for every phase

A phase is complete only when all applicable items are true:

- [ ] Scope and acceptance criteria are satisfied.
- [ ] Relevant backend skill(s) were applied.
- [ ] Data ownership, visibility and lifecycle are documented.
- [ ] Authentication and authorization are enforced at the trusted boundary.
- [ ] Migrations are committed and work from a clean local database.
- [ ] Positive and negative tests pass.
- [ ] Runtime input validation and stable error handling are present.
- [ ] No privileged secret is exposed.
- [ ] TypeScript/database types are current.
- [ ] Documentation and ADRs reflect the implementation.
- [ ] CI passed and results were inspected.
- [ ] Rollback or forward-recovery implications are understood.
- [ ] Product-owner questions are resolved or explicitly recorded as blockers.

## 6. First implementation milestone

We will not attempt to build every backend domain at once. The first milestone is deliberately small:

**Milestone 1: Authenticated profile vertical slice**

1. Confirm Phase 0 scope and SDK compatibility.
2. Approve Phase 1 architecture and profile authorization rules.
3. Set up local Supabase and migration workflow.
4. Implement Clerk authentication in Expo.
5. Connect Clerk JWTs to Supabase.
6. Create the profiles table with RLS and database tests.
7. Implement idempotent profile provisioning.
8. Connect the existing profile experience to real profile data.
9. Verify cross-user denial, sign-out, token refresh and clean database reset.
10. Merge only after the completion gate passes.

This proves the core identity, token, database and authorization architecture before we build posts, stories or messaging on top of it.

## 7. Open decisions to resolve before implementation

These are product/architecture decisions, not details to guess in code:

1. **Profile provisioning:** verified Clerk webhook with reconciliation, or another documented idempotent server-side flow?
2. **Profile visibility:** exact public/private profile and follow-request rules.
3. **Blocking:** what happens to follows, messages, search, feed visibility and existing conversations after a block?
4. **Feed:** chronological following feed only for the first release, or additional discovery/ranking?
5. **Stories:** exact lifetime, audience options and viewer-list visibility.
6. **Messaging:** confirm text-only initial scope, message requests, group creation and read receipts.
7. **Media:** which assets are public and which require private/signed delivery?
8. **Notifications:** in-app only initially, or push notifications in the first release?
9. **Account deletion:** immediate deletion versus a grace period and retention requirements.
10. **Environments:** confirm development, staging and production ownership and access.

## 8. Official technical references

Check these sources again at the time of implementation because SDK APIs and dashboard steps can change:

- [Supabase — Clerk third-party authentication](https://supabase.com/docs/guides/auth/third-party/clerk)
- [Clerk — Supabase integration](https://clerk.com/docs/guides/development/integrations/databases/supabase)
- [Expo — Using Clerk](https://docs.expo.dev/guides/using-clerk/)
- [Expo — Using Supabase](https://docs.expo.dev/guides/using-supabase/)
- [Supabase — Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase — Edge Functions](https://supabase.com/docs/guides/functions)
- [Supabase — Database testing](https://supabase.com/docs/guides/database/testing)
- [Supabase — CLI testing and linting](https://supabase.com/docs/guides/local-development/cli/testing-and-linting)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)

---

**Execution rule:** We work on one phase at a time. At the end of each phase, review the implementation against its completion gate together. Do not start the next phase until the current phase is accepted or its remaining risks are explicitly recorded.
