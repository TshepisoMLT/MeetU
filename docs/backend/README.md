# MeetU Backend Engineering Documentation

> **Architecture decision update — 18 December 2026:** Supabase Auth is MeetU's sole identity provider. This supersedes the legacy Clerk-specific identity, JWT, integration and ADR guidance below. Do not implement Clerk or a third-party Clerk-to-Supabase token bridge. The current mobile authentication implementation is documented in [SUPABASE_AUTH.md](./SUPABASE_AUTH.md).

**Document type:** Architecture and engineering specification\
**Project:** MeetU Mobile\
**Status:** Proposed baseline --- implementation decisions must be
verified against the repository and current provider documentation\
**Primary client:** Expo / React Native / TypeScript\
**Backend platform:** Supabase\
**Identity provider:** Supabase Auth\
**Database:** Supabase PostgreSQL

------------------------------------------------------------------------

## 1. Purpose and scope

This document defines the target backend architecture for MeetU. It is
intended to guide implementation, code review, testing, security
assessment, deployment and future architectural decisions.

The backend must be designed as a production-oriented system from the
beginning, but delivered incrementally. Production-oriented does not
mean introducing microservices or unnecessary infrastructure. It means
establishing correct data ownership, authorization, migrations,
observability, failure handling, testing and operational practices
before features become difficult to change.

### 1.1 Goals

-   Provide a secure foundation for a social networking application.
-   Keep authentication, authorization and application data
    responsibilities explicit.
-   Support posts, stories, profiles, follows, messaging, notifications,
    discovery and moderation.
-   Protect private user data and enforce access rules at trusted
    backend boundaries.
-   Support media uploads and real-time experiences.
-   Keep the architecture maintainable for a small engineering team.
-   Allow a future web client or dedicated API layer without rewriting
    the domain model.
-   Make schema and security changes reproducible through
    version-controlled migrations.

### 1.2 Non-goals for the initial architecture

-   A separate Express.js or Fastify API server.
-   Microservices or independently deployed domain services.
-   Multiple competing authentication providers.
-   A custom messaging infrastructure.
-   Premature recommendation/ML infrastructure.
-   Complex analytics pipelines or data warehouses.
-   Payments or monetisation unless separately approved as product
    requirements.

### 1.3 Existing product constraints to preserve

-   The mobile application uses Expo, React Native, TypeScript and Expo
    Router.
-   The codebase is organised by product feature; backend access should
    follow the same feature boundaries.
-   Clerk is the chosen identity provider and Supabase is the
    data/backend platform. Supabase Auth must not become a second
    independent identity system.
-   Backend implementation is to be built feature by feature.
-   Public and private profiles are supported.
-   The initial product language is English.
-   Features deferred to a later release should be explicitly marked
    rather than represented as available.
-   The existing MeetU UI and product decisions remain the source of
    truth for client behaviour.

------------------------------------------------------------------------

## 2. Architecture decision

### 2.1 Recommended architecture

Use a **managed backend with a modular application architecture**:

-   **Expo client:** presentation, navigation, local interaction state
    and client-side input validation.
-   **Clerk:** user identity, authentication, sessions and identity
    lifecycle.
-   **Supabase PostgreSQL:** durable application data and relational
    integrity.
-   **Supabase Row Level Security (RLS):** database-level authorization
    for exposed data.
-   **Supabase Storage:** user-generated media with controlled upload
    and read access.
-   **Supabase Realtime:** selected live updates such as messages and
    notification changes.
-   **Supabase Edge Functions:** trusted operations, provider
    integrations, webhooks and workflows that should not be implemented
    as privileged client operations.

Do not add a standalone API server merely to make the architecture look
more conventional. The database API and Edge Functions provide the
initial backend interface. Introduce a separate API service only when a
concrete requirement justifies its operational cost.

### 2.2 High-level context diagram

``` mermaid
flowchart TB
    U[MeetU user] --> APP[MeetU mobile app<br/>Expo / React Native]
    APP --> CLERK[Clerk<br/>Identity and sessions]
    APP --> SB[Supabase platform]
    CLERK -. trusted JWT integration .-> SB
    SB --> DB[(PostgreSQL)]
    SB --> ST[Supabase Storage]
    SB --> RT[Supabase Realtime]
    APP --> EF[Supabase Edge Functions]
    EF --> DB
    EF --> ST
    EF --> EXT[External providers / webhooks]
```

The exact Clerk-to-Supabase token integration must be configured and
verified using current official documentation before implementation. The
application must never treat a client-provided user ID as proof of
identity.

### 2.3 Trust boundaries

1.  **Untrusted client:** The mobile app can be inspected, modified or
    automated. Any client-side check can be bypassed.
2.  **Authenticated request:** A valid Clerk-issued token establishes
    identity only after its signature, issuer, audience and claims are
    validated by the receiving system.
3.  **Database authorization:** RLS and database constraints decide
    which records an authenticated identity can read or mutate.
4.  **Privileged server execution:** Edge Functions may perform
    operations unavailable to the client. They must authenticate and
    authorize every request and keep privileged secrets server-side.
5.  **External systems:** Webhooks and provider callbacks are untrusted
    until signatures, timestamps and replay protections are validated.

### 2.4 Core architectural rules

-   Authentication is not authorization.
-   RLS is mandatory on tables exposed through the Supabase Data API.
-   Deny access by default; grant only the operations a role needs.
-   Never trust user IDs, ownership fields, role names or moderation
    status supplied by the client.
-   Keep service-role and secret keys out of the app bundle and all
    public environment variables.
-   Use database constraints for durable invariants, not only UI
    validation.
-   Use migrations as the source of truth for schema changes.
-   Keep business rules testable and avoid putting complex workflows in
    screen components.
-   Prefer a modular monolith and clear domain boundaries over premature
    service decomposition.

------------------------------------------------------------------------

## 3. System responsibilities

  -----------------------------------------------------------------------
  Layer                   Responsibility          Must not own
  ----------------------- ----------------------- -----------------------
  Expo app                UI, navigation, local   Privileged
                          state, input feedback,  authorization, secret
                          optimistic presentation keys

  Clerk                   Identity, credentials,  Social graph and post
                          sessions, account       data
                          authentication          

  PostgreSQL              Durable records,        Mobile presentation
                          relationships,          state
                          constraints,            
                          transactions            

  RLS                     Row-level authorization Product UI decisions

  Storage                 Media objects and       Media metadata business
                          access policies         rules alone

  Realtime                Live delivery of        Durable source of truth
                          permitted database      
                          changes                 

  Edge Functions          Trusted workflows,      Unvalidated client
                          webhooks, privileged    authority
                          integrations            

  Monitoring              Errors, latency,        Sensitive content
                          operational signals     logging
  -----------------------------------------------------------------------

### 3.1 Identity mapping

Use Clerk as the single identity provider. Store a stable Clerk subject
identifier in the application profile record, for example
`clerk_user_id`.

Requirements:

-   The value must be unique and non-null for provisioned accounts.
-   The value must be derived from a verified Clerk token or trusted
    webhook, never accepted as authoritative from a client request.
-   Application records should use an internal UUID primary key. This
    keeps domain relationships independent of provider-specific
    identifier formats.
-   Account deletion and identity lifecycle events must be handled
    deliberately.
-   Webhook processing must be signature-verified and idempotent.
-   Do not store passwords or recreate Clerk's credential/session system
    in PostgreSQL.

**Important integration gate:** Before writing RLS policies, verify how
Clerk JWT claims map to the PostgreSQL identity function used by
Supabase. Do not copy Supabase Auth examples that assume `auth.uid()`
returns a UUID unless that is true for the configured Clerk integration.
Establish and test a safe identity-mapping pattern first.

------------------------------------------------------------------------

## 4. Domain modules and feature boundaries

The backend should be divided by domain. The mobile app can keep
feature-first folders while sharing a small set of infrastructure
clients.

### 4.1 Core domains

  -----------------------------------------------------------------------
  Domain                  Main responsibilities   Priority
  ----------------------- ----------------------- -----------------------
  Identity and profiles   App profile, username,  Foundation
                          biography, avatar,      
                          privacy                 

  Social graph            Follow requests,        Core
                          follows, blocks, mutes  

  Posts and feed          Text/media posts, feed  Core
                          queries, likes,         
                          reposts, bookmarks      

  Comments                Comment creation,       Core
                          replies if approved,    
                          deletion, counts        

  Stories                 Story creation, media,  Core
                          viewer records, expiry  

  Messaging               Conversations,          Core
                          participants, messages, 
                          requests, read state    

  Notifications           In-app notifications,   Core
                          read state, push        
                          delivery records        

  Media                   Upload lifecycle,       Foundation
                          metadata, ownership,    
                          access                  

  Discovery and search    User/post discovery,    Later increment
                          search indexes and      
                          ranking                 

  Moderation and safety   Reports, blocks,        Foundation for launch
                          enforcement actions,    
                          audit trail             

  Administration          Restricted operational  Later increment
                          and moderation tools    
  -----------------------------------------------------------------------

### 4.2 Suggested client structure

Keep UI and backend access separate. Adapt names to the actual
repository rather than creating duplicate folders.

``` text
src/
  features/
    profiles/
      api/
      hooks/
      types/
    social-graph/
      api/
      hooks/
      types/
    feed/
      api/
      hooks/
      types/
    stories/
      api/
      hooks/
      types/
    messaging/
      api/
      hooks/
      types/
    notifications/
      api/
      hooks/
      types/
    moderation/
      api/
      hooks/
      types/
  lib/
    clerk/
    supabase/
    query/
  shared/
    errors/
    validation/
    types/

supabase/
  config.toml
  migrations/
  functions/
    _shared/
    clerk-webhook/
    create-post/
    create-conversation/
    send-message/
    report-content/
  tests/

docs/
  backend/
```

Do not create an Edge Function for every CRUD operation by default.
Direct client-to-Supabase access is acceptable when RLS, constraints and
policies fully enforce the operation. Use a function when the workflow
needs privileged credentials, multiple trusted steps, external
integrations, rate control, or logic that should not be exposed to the
client.

------------------------------------------------------------------------

## 5. Data model

This is a logical starting model, not executable migration SQL. Final
column types, nullability, indexes, deletion behaviour and policies must
be reviewed before migrations are applied.

### 5.1 Common conventions

-   Primary keys: UUID generated by PostgreSQL.
-   Timestamps: `timestamptz` stored in UTC.
-   Ownership: explicit `user_id` foreign keys to the internal profile
    UUID.
-   Text: bounded lengths at the database boundary where practical.
-   Statuses: constrained values or lookup tables; avoid arbitrary
    client strings.
-   Counts: derive from relational records or maintain with carefully
    tested database logic. Never trust client-supplied counts.
-   Deletion: choose `RESTRICT`, `CASCADE` or soft deletion deliberately
    for each relationship.
-   Public identifiers: usernames and slugs need case-insensitive
    uniqueness where appropriate.
-   Use indexes based on actual query patterns, not indiscriminately.

### 5.2 Identity and profiles

**profiles** - `id` UUID primary key. - `clerk_user_id` unique, non-null
external identity subject. - `username` unique normalized handle. -
`display_name`. - `bio`. - `avatar_media_id` nullable reference to
media. - `profile_visibility` (`public`, `private`). - `account_status`
(`active`, `suspended`, `deletion_pending`, `deleted`). - `created_at`,
`updated_at`.

**profile_settings** - `user_id` primary key. - Privacy and notification
preferences. - Discovery/search visibility settings. - Timestamp fields.

Avoid storing sensitive authentication credentials in profiles. Keep
public profile fields separate from private account settings where doing
so simplifies RLS.

### 5.3 Social graph

**follows** - `follower_id`, `following_id`, `created_at`. - Composite
primary key `(follower_id, following_id)`. - Check that a user cannot
follow themselves. - Private accounts require an accepted follow
relationship before protected content is visible.

**follow_requests** - `id`, `requester_id`, `target_id`, `status`,
timestamps. - Unique active request per requester/target pair. - Only
the target may accept or reject. - Define cancellation and
repeat-request behaviour.

**user_blocks** - `blocker_id`, `blocked_id`, `created_at`. - Composite
key and no self-block. - Blocking must affect profile visibility,
follows, messaging, search and feed eligibility consistently.

**user_mutes** - `muter_id`, `muted_id`, `created_at`. - Mute is
distinct from block and should not be treated as a security boundary.

### 5.4 Posts and feed

**posts** - `id`, `author_id`, `body`, `post_type`, `visibility`,
`status`, timestamps, `deleted_at`. - `post_type` may include text,
image, video or mixed media according to the product contract. -
`visibility` must be enforced in database queries and RLS. - `status`
should distinguish active, removed and moderation-held states.

**post_media** - `id`, `post_id`, `media_id`, `position`, optional
caption/alt text. - Unique `(post_id, position)`.

**post_likes** - `post_id`, `user_id`, `created_at`. - Composite unique
key `(post_id, user_id)`.

**post_reposts** - `post_id`, `user_id`, `created_at`. - Composite
unique key `(post_id, user_id)`.

**post_bookmarks** - `post_id`, `user_id`, `created_at`. - Composite
unique key `(post_id, user_id)`. - Bookmark records are private to the
owner.

**comments** - `id`, `post_id`, `author_id`, `parent_comment_id`
nullable, `body`, status and timestamps. - Decide whether nested replies
are supported in the first release; constrain depth if they are. -
Deletion should preserve thread integrity and moderation evidence where
required.

**Feed query contract** - Cursor-based pagination, not offset pagination
for an actively changing feed. - Stable ordering with a tie-breaker,
e.g. `(created_at, id)`. - Apply visibility, block, mute and moderation
rules before returning records. - Return only fields needed by the
client. - Avoid one database request per post for author, media and
engagement counts (N+1 pattern). - Treat ranking as a replaceable query
strategy; begin with a predictable chronological feed unless product
requirements approve otherwise.

### 5.5 Stories

**stories** - `id`, `author_id`, `media_id`, optional text overlay,
`created_at`, `expires_at`, status. - `expires_at` is set by trusted
backend logic. - Expired stories must not be returned by normal viewer
queries even if a cleanup task has not run. - Retention/deletion policy
for expired media must be explicit.

**story_views** - `story_id`, `viewer_id`, `viewed_at`. - Unique
`(story_id, viewer_id)` if the product counts unique viewers; otherwise
model view events separately. - Only the story owner may access the
viewer list, subject to product policy.

The Add Story UI item is a client presentation concept, not a database
story record. A user's active story is a separate story entity.

### 5.6 Messaging

**conversations** - `id`, `conversation_type`, `created_by`, timestamps,
`last_message_at`. - Do not assume every conversation is a group; direct
conversations should have a deterministic uniqueness strategy.

**conversation_members** - `conversation_id`, `user_id`, `joined_at`,
`left_at`, `role`, `last_read_at`, `muted_at`. - Unique active
membership per user/conversation. - Access to messages must require
active membership.

**message_requests** - `id`, `conversation_id`, `requester_id`,
`recipient_id`, `status`, timestamps. - Define when a conversation is
created and when it becomes an accepted conversation. - A blocked
relationship must prevent prohibited requests and messaging.

**messages** - `id`, `conversation_id`, `sender_id`, `message_type`,
`body`, `created_at`, `edited_at`, `deleted_at`. - Validate sender
membership at write time. - Media messages reference media records
rather than accepting arbitrary storage paths. - Add idempotency support
for client retries. - Define edit/delete rules and delivery/read
semantics.

**message_attachments** - `message_id`, `media_id`, `position`.

Do not expose message contents through broad public table policies.
Conversation membership is the central authorization rule.

### 5.7 Notifications

**notifications** - `id`, `recipient_id`, `actor_id` nullable,
`notification_type`, `entity_type`, `entity_id`, `read_at`,
`created_at`. - Only recipient can read/update read state. - Define
deduplication rules for repeated events.

**push_devices** - `id`, `user_id`, `provider`, `device_token`,
`platform`, `last_seen_at`, `revoked_at`. - Device tokens are private
and must never be publicly readable. - Handle token rotation and logout.

Notification delivery should be asynchronous where possible. A failed
push delivery must not roll back the underlying social action.

### 5.8 Media

**media** - `id`, `owner_id`, `bucket`, `object_path`, `media_type`,
`mime_type`, `size_bytes`, `width`, `height`, `duration_ms`, `status`,
timestamps. - Status lifecycle: `pending_upload`, `uploaded`,
`processing`, `ready`, `rejected`, `deleted`. - Validate file type,
size, ownership and upload state. - Do not trust filename extensions or
client-reported MIME type alone. - Avoid public buckets for private
content. Prefer private storage and short-lived signed URLs where access
requires authorization. - Use generated object paths; do not allow users
to choose arbitrary paths that can overwrite another user's objects.

### 5.9 Moderation and audit

**content_reports** - `id`, `reporter_id`, `target_type`, `target_id`,
`reason_code`, optional details, status, timestamps. - A user can report
content/users but cannot decide the moderation outcome.

**moderation_actions** - `id`, `moderator_id`, `target_type`,
`target_id`, `action_type`, reason, created_at. - Restricted to trusted
administrative workflows. - Immutable or append-only where feasible.

**audit_events** - Record security-sensitive actions and administrative
changes. - Avoid storing passwords, tokens, private message bodies or
unnecessary personal data. - Restrict read access to authorized
operators.

------------------------------------------------------------------------

## 6. Authorization and Row Level Security

RLS is a core security boundary, not an optional hardening step.

### 6.1 Policy design process

For every table, document:

1.  Which roles can access it?
2.  Which rows can each role see?
3.  Which columns may be changed?
4.  What ownership or membership predicate applies?
5.  What happens for blocked, suspended or deleted users?
6.  What happens when related records are private?
7.  Can the operation be performed through the client, or must it use a
    trusted function?

Use least privilege. Avoid broad policies such as "all authenticated
users can select all rows."

### 6.2 Policy matrix (initial target)

  -------------------------------------------------------------------------
  Resource          Anonymous         Authenticated     Other authenticated
                                      owner             user
  ----------------- ----------------- ----------------- -------------------
  Public profile    Read approved     Read/update       Read approved
                    public fields     permitted fields  public fields

  Private profile   No protected      Read/update       Only if accepted
                    fields            permitted fields  follower, as policy
                                                        defines

  Posts             Public posts only Manage own posts  Read only when
                                                        visibility permits

  Likes             Product-defined   Manage own like   Read
                    public aggregate                    aggregate/records
                                                        as designed

  Bookmarks         No                Read/manage own   No

  Stories           Active public     Manage own        Only if
                    stories only      stories           visibility/follow
                                                        rules permit

  Messages          No                Read/write as     No
                                      active member     

  Notifications     No                Read/update own   No

  Push devices      No                Manage own        No
                                      devices           

  Reports           No                Create/read own   No
                                      submission status 
                                      if desired        

  Moderation        No                No                No, except
  actions                                               authorized staff
                                                        through trusted
                                                        path
  -------------------------------------------------------------------------

This is a planning matrix, not a substitute for exact SQL policies.

### 6.3 Clerk and Supabase integration safeguards

-   Configure Supabase's supported third-party JWT trust integration for
    Clerk using current official provider documentation.
-   Verify token issuer, audience, expiry and signing-key rotation
    behaviour.
-   Decide the canonical claim that identifies the Clerk user.
-   Establish a secure mapping from that claim to
    `profiles.clerk_user_id`.
-   Do not assume `auth.uid()` has the same semantics as Supabase Auth
    UUIDs.
-   Do not use user-editable metadata for authorization decisions.
-   Keep privileged keys server-only.
-   Test anonymous, authenticated owner, authenticated non-owner,
    blocked user, private-profile follower and non-follower cases.

### 6.4 Database functions and triggers

-   Prefer ordinary constraints and `SECURITY INVOKER` functions.
-   Treat `SECURITY DEFINER` as privileged code requiring a security
    review.
-   Set a safe `search_path` in privileged functions.
-   Restrict function execution grants explicitly.
-   Do not create a privileged function in an exposed schema with
    default public execution.
-   Ensure triggers cannot be used to bypass ownership or moderation
    rules.
-   Keep business logic understandable and covered by database tests.

------------------------------------------------------------------------

## 7. API and operation contracts

Supabase's Data API is an API surface. It is not a reason to expose
every table or every column. Treat client-facing operations as
deliberate contracts.

### 7.1 Operation categories

**Direct database operations** Use for straightforward reads and writes
that can be safely enforced by RLS, constraints and transactions.

Examples: - Read a permitted public profile. - Fetch a user's own
bookmarks. - Like/unlike a post when uniqueness and ownership are
enforced. - Update permitted profile fields.

**Edge Function operations** Use for privileged or multi-step workflows.

Examples: - Clerk webhook processing. - Creating a conversation with
membership checks and request rules. - Sending a message with
membership, block and request validation. - Generating signed media
upload/download URLs where needed. - Moderation workflows. - External
push notification delivery. - Operations requiring secrets or privileged
database access.

### 7.2 Contract requirements

Every operation must specify:

-   Name and purpose.
-   Authentication requirement.
-   Authorization rule.
-   Input schema and maximum lengths.
-   Output schema.
-   Error codes.
-   Idempotency behaviour.
-   Rate limit or abuse control.
-   Logging/monitoring events.
-   Tests for success and denial.

### 7.3 Error model

Use stable application-level error codes. Do not return raw database
errors, stack traces, SQL, provider secrets or internal implementation
details to clients.

Suggested categories:

  Code                  Meaning
  --------------------- -------------------------------------------
  `UNAUTHENTICATED`     No valid identity
  `FORBIDDEN`           Identity lacks permission
  `VALIDATION_ERROR`    Input invalid
  `NOT_FOUND`           Resource does not exist or is not visible
  `CONFLICT`            State/uniqueness conflict
  `RATE_LIMITED`        Request quota exceeded
  `MEDIA_REJECTED`      Upload failed validation
  `TEMPORARY_FAILURE`   Retry may succeed
  `INTERNAL_ERROR`      Unexpected server failure

Avoid revealing whether a private resource exists when that would leak
information.

### 7.4 Idempotency and retries

-   Client network retries must not create duplicate messages, posts or
    follow requests.
-   Use idempotency keys for operations where duplicate execution is
    harmful.
-   Enforce uniqueness at the database layer as a second line of
    defence.
-   Do not blindly retry non-idempotent writes.
-   Use bounded retries with backoff for transient provider failures.
-   Make webhook handlers idempotent using provider event IDs.

------------------------------------------------------------------------

## 8. Media and storage security

Media is a high-risk part of a social application because uploads can be
large, abusive or private.

### 8.1 Upload lifecycle

1.  Client requests permission to upload.
2.  Backend verifies identity, ownership and upload eligibility.
3.  Backend issues a constrained upload path or signed upload
    capability.
4.  Client uploads to the designated bucket/path.
5.  Backend validates metadata and, where required, inspects or
    processes the object.
6.  Media status changes to `ready` only after validation.
7.  Post/story/message references the ready media record.
8.  Cleanup removes abandoned uploads and media whose retention period
    has ended.

### 8.2 Required controls

-   Per-file and per-user size limits.
-   Allowlisted media types and content inspection.
-   Generated storage paths.
-   Private buckets for private user content.
-   RLS/storage policies aligned with the owning media record.
-   Signed URLs with short expiry for protected media.
-   Upload quotas and rate limits.
-   Orphaned upload cleanup.
-   Malware/content scanning strategy appropriate to launch risk.
-   Image/video processing limits and timeouts.
-   No arbitrary user-controlled bucket or object path.

### 8.3 Privacy rules

A public post does not automatically make every associated object public
forever. Access to media must remain consistent with post visibility,
profile privacy, blocks and moderation state. Signed URLs should not be
treated as permanent authorization.

------------------------------------------------------------------------

## 9. Realtime and messaging architecture

Realtime is a delivery mechanism; PostgreSQL remains the durable source
of truth.

### 9.1 Use Realtime selectively

Appropriate initial candidates: - New messages in conversations the user
can access. - Conversation list updates. - Notification changes. -
Selected presence/typing indicators if approved.

Avoid subscribing to entire tables or broadcasting sensitive payloads to
broad channels.

### 9.2 Messaging invariants

-   Only active conversation members can read messages.
-   Only permitted active members can send messages.
-   Sender identity comes from the verified request context, not a
    client-supplied sender ID.
-   Blocks and message-request state are checked before sending.
-   Message ordering is deterministic.
-   Retries do not duplicate messages.
-   Read state is per participant.
-   Realtime events must not bypass the same authorization rules as
    normal reads.
-   Push notifications should avoid exposing message content on lock
    screens unless the user explicitly enables previews.

### 9.3 Delivery states

Define product semantics before implementation. A minimal model may
distinguish: - Sent: persisted by the backend. - Delivered: delivered to
a recipient device where supported. - Read: recipient read state
advanced.

Do not label a message "delivered" merely because a database insert
succeeded.

------------------------------------------------------------------------

## 10. Feed, discovery and search

### 10.1 Initial feed strategy

Start with a chronological feed of eligible posts from followed
accounts, plus any explicitly approved public discovery content. Keep
ranking logic separate so it can evolve without changing the post model.

Eligibility must consider: - Profile visibility and follow acceptance. -
Blocks in either direction. - Muted accounts where product rules
apply. - Post visibility. - Deleted, suspended or moderation-held
content. - Story expiry for story queries.

### 10.2 Pagination

Use keyset/cursor pagination with a stable ordering tuple such as
`(created_at, id)`. Define cursor encoding and validation. Return
`has_more` or a next cursor without exposing internal query details.

### 10.3 Search

Initial search may use PostgreSQL indexes and full-text search where
suitable. Search must respect profile visibility, blocks, moderation and
account status. Add an external search service only when measured
product needs justify it.

------------------------------------------------------------------------

## 11. Notifications and background work

### 11.1 Event-driven approach

Social actions may create durable notification records: - Follow request
/ accepted follow. - Like. - Comment. - Repost. - Message. - Story
interaction, if approved.

Use database transactions or reliable event/outbox patterns where the
source action and notification must remain consistent.

### 11.2 Delivery separation

Persist the in-app notification first. Push delivery is a separate side
effect. If push delivery fails, the in-app notification remains
available and delivery can be retried.

### 11.3 Background jobs

Use scheduled functions or an appropriate queue mechanism for: - Expired
story cleanup. - Abandoned upload cleanup. - Push delivery retries. -
Moderation processing. - Notification maintenance.

Every job should be safe to run more than once, bounded in duration and
observable. Avoid introducing a queue product until workload and
reliability requirements justify it.

------------------------------------------------------------------------

## 12. Privacy, safety and account lifecycle

### 12.1 Account states

Define transitions for: - Active. - Temporarily restricted/suspended. -
Deletion pending. - Deleted/anonymized.

The state transition must define whether the user can authenticate,
publish, message, appear in search, receive notifications or access
existing content.

### 12.2 Blocking and muting

Blocking is a security and safety rule. Apply it consistently across: -
Profile access. - Follow relationships and requests. - Feed
visibility. - Search results. - Messaging and message requests. - Story
visibility and viewer access. - Notifications.

Muting is a preference and usually affects feed/notification
presentation rather than authorization.

### 12.3 Reporting and moderation

-   Allow reporting of supported content and accounts.
-   Prevent users from reading other users' reports.
-   Restrict moderation actions to trusted staff.
-   Record moderator identity, reason and timestamp.
-   Keep an audit trail for consequential enforcement.
-   Define appeal and reversal processes before building a full
    moderation console.
-   Avoid exposing internal moderation notes to reported users.

### 12.4 Data retention and deletion

Document retention for profiles, posts, messages, media, reports, audit
records and backups. User deletion is not simply deleting a Clerk
account. It requires an orchestrated lifecycle across Clerk, PostgreSQL,
Storage, push tokens and relevant provider records.

Deletion workflows must be idempotent, auditable and consistent with
legal obligations. Define what is deleted, anonymized or retained and
why before launch.

------------------------------------------------------------------------

## 13. Performance and scalability

Design for measurable growth without speculative infrastructure.

### 13.1 Database

-   Index foreign keys and common filter/order combinations.
-   Add composite indexes based on feed, conversation and notification
    query plans.
-   Use `EXPLAIN (ANALYZE, BUFFERS)` on representative slow queries in a
    safe environment.
-   Avoid N+1 client queries.
-   Select explicit columns instead of `select *` for stable client
    contracts.
-   Paginate every potentially large collection.
-   Keep transactions short.
-   Use constraints to prevent duplicate relationships and invalid
    states.
-   Monitor connection, query and storage usage against the selected
    Supabase plan.

### 13.2 Client/network

-   Cache read-heavy data with explicit invalidation.
-   Use optimistic UI only where rollback behaviour is defined.
-   Handle offline and reconnect states.
-   Avoid downloading full-resolution media for feed thumbnails.
-   Use bounded image/video dimensions and appropriate transformations.
-   Debounce search input.
-   Prevent duplicate submissions during loading.

### 13.3 Scaling triggers

Reassess architecture when evidence shows: - Database query latency or
connection pressure is persistently high. - Edge Functions cannot meet
execution or workflow requirements. - Feed ranking needs substantial
compute or independent deployment. - Media processing requires dedicated
workers. - Multiple clients need a stable domain API independent of
Supabase's data model. - Operational isolation or team ownership
requires separate services.

A dedicated API is a response to a measured requirement, not a default
milestone.

------------------------------------------------------------------------

## 14. Reliability and failure handling

Each feature must define: - Loading state. - Empty state. - Validation
failure. - Permission denied. - Not found. - Conflict/duplicate
action. - Network timeout. - Offline/reconnect behaviour. - Provider
outage. - Partial success. - Retry policy.

Examples: - If a like request times out, reconcile by reading the
authoritative like state before retrying. - If a push provider is
unavailable, preserve the in-app notification and retry delivery. - If a
media upload succeeds but post creation fails, retain a recoverable
pending media record and clean it up later. - If Realtime disconnects,
refetch authoritative data and resume subscriptions. - If a message send
times out, use an idempotency key before attempting another insert.

------------------------------------------------------------------------

## 15. Testing and quality strategy

Testing must cover both expected behaviour and denied access.

### 15.1 Test layers

  -----------------------------------------------------------------------
  Layer                   What to test            Suggested approach
  ----------------------- ----------------------- -----------------------
  Database                Constraints, triggers,  SQL tests / Supabase
                          RLS, transactions       test tooling

  Edge Functions          Validation, auth,       Deno-compatible
                          authorization,          unit/integration tests
                          idempotency             

  Client services         Mapping, retries, error Jest or repository's
                          handling                established test runner

  UI                      Loading, empty, error   React Native Testing
                          and interaction states  Library

  End-to-end              Signup, feed, posting,  Maestro or established
                          follow, message,        E2E framework
                          privacy                 

  Security                Cross-user access,      Automated negative
                          IDOR, token misuse,     tests and manual review
                          abuse limits            
  -----------------------------------------------------------------------

Use the test runner and conventions already installed in the repository.
Do not introduce overlapping test frameworks without a reason.

### 15.2 Mandatory authorization test cases

For every protected domain, test: - Anonymous request. - Authenticated
owner. - Authenticated non-owner. - Blocked user. - Private-profile
non-follower. - Accepted follower. - Suspended account. -
Expired/invalid token. - Malformed or oversized input. - Replayed
request. - Duplicate request. - Unauthorized update of ownership fields.

### 15.3 Release gates

A backend feature is not complete until: - Migration is reviewed and
reproducible. - RLS and storage policies are enabled and tested. - Input
validation exists at the trusted boundary. - Success and denial paths
are tested. - Errors are mapped safely. - Logs/metrics exist for
important operations. - Documentation and generated types are updated. -
Rollback or recovery approach is understood.

------------------------------------------------------------------------

## 16. Observability and operations

### 16.1 What to monitor

-   Edge Function request count, error rate and latency.
-   Database query latency and resource usage.
-   Authentication integration failures.
-   Realtime connection and subscription errors.
-   Storage upload failures and growth.
-   Push delivery success/failure.
-   Message send failures.
-   Feed query latency.
-   Moderation/report processing backlog.
-   Application crashes and client-side network errors.

### 16.2 Logging rules

-   Use structured logs with request/correlation IDs.
-   Record operation name, outcome, duration and safe identifiers.
-   Never log access tokens, secret keys, passwords, full message bodies
    or unnecessary personal data.
-   Redact provider responses where they may contain credentials or
    personal information.
-   Define retention and access controls for logs.

### 16.3 Monitoring tools

Use Supabase's built-in logs and metrics initially. Add client
crash/error monitoring such as Sentry only after confirming project
requirements, privacy configuration and SDK compatibility. Monitoring
tools should not become another source of user content leakage.

### 16.4 Backups and recovery

-   Confirm backup and point-in-time recovery capabilities for the
    selected Supabase plan.
-   Define recovery point objective (RPO) and recovery time objective
    (RTO) before production.
-   Test restoration in a non-production environment.
-   Keep migrations and operational configuration version-controlled.
-   Understand that database backups and Storage object backups may have
    different coverage and recovery procedures.

------------------------------------------------------------------------

## 17. Environments, secrets and deployment

### 17.1 Environments

Maintain separate development, preview/staging and production
environments. Do not use production user data for routine development.

Each environment needs: - Separate Clerk instance/configuration as
appropriate. - Separate Supabase project. - Separate allowed redirect
URLs and deep links. - Separate secrets and webhook endpoints. -
Documented migration process. - A safe test account and test data
strategy.

### 17.2 Secrets

-   Keep Clerk secret keys, Supabase secret/service-role keys and
    webhook signing secrets in managed server-side secret storage.
-   Client configuration may contain only the intended publishable
    Supabase key and public Clerk publishable configuration.
-   Never commit `.env` files containing secrets.
-   Maintain `.env.example` with placeholder names only.
-   Rotate exposed credentials immediately.
-   Restrict production secret access to the minimum necessary people
    and systems.

### 17.3 Migration workflow

1.  Create a migration using the current Supabase CLI workflow.
2.  Review SQL and policy changes.
3.  Apply to local/development database.
4.  Run schema, RLS and integration tests.
5.  Review database advisors and query plans where relevant.
6.  Apply to staging.
7.  Validate critical workflows.
8.  Apply to production through a controlled release.
9.  Verify health and retain a recovery plan.

Never make undocumented manual production schema changes. Follow the
current Supabase CLI documentation rather than assuming command syntax.

### 17.4 CI pipeline

Recommended stages: 1. Install using the repository's pinned package
manager and lockfile. 2. Lint. 3. Typecheck. 4. Unit tests. 5. Database
migration validation. 6. RLS/security tests. 7. Edge Function tests. 8.
Build validation. 9. Preview deployment where configured. 10. Controlled
production release.

Production migrations and deployments must require appropriate approval
and must not run from untrusted pull-request code with production
secrets.

------------------------------------------------------------------------

## 18. API and schema versioning

-   Keep client-facing domain operations backward compatible where
    possible.
-   Prefer additive schema changes before destructive changes.
-   For breaking changes, use expand-and-contract migrations:
    1.  Add new schema.
    2.  Deploy compatible code.
    3.  Backfill data.
    4.  Switch reads/writes.
    5.  Remove old schema only after all clients have migrated.
-   Mobile clients may remain installed on older versions; backend
    changes must account for version skew.
-   Consider a minimum supported app version only for security or
    compatibility emergencies.
-   Generate and commit database types using a reproducible process.
-   Document any Edge Function request/response contract changes.

------------------------------------------------------------------------

## 19. Implementation roadmap

Build vertically: each phase should produce a working, tested slice.

### Phase 0 --- Architecture and integration proof

-   Confirm repository structure and installed versions.
-   Create architecture decision records.
-   Create separate development Clerk and Supabase projects.
-   Prove Clerk token validation through the chosen Supabase
    integration.
-   Establish profile identity mapping.
-   Prove RLS for owner versus non-owner.
-   Establish migrations, local development and CI.
-   Define environment and secret handling.

**Exit criteria:** An authenticated test user can access only their own
protected test record; a second user is denied; no privileged key exists
in the mobile bundle.

### Phase 1 --- Profiles and social graph

-   Profile provisioning and lifecycle.
-   Username uniqueness.
-   Public/private visibility.
-   Follow requests and accepted follows.
-   Block and mute.
-   RLS and negative authorization tests.

**Exit criteria:** Profile and relationship rules behave consistently
across direct reads and related feature queries.

### Phase 2 --- Posts and feed

-   Post creation and editing/deletion rules.
-   Media association.
-   Likes, reposts, bookmarks and comments.
-   Cursor-based feed.
-   Visibility and moderation filtering.

**Exit criteria:** Users cannot read or mutate content they are not
permitted to access; feed pagination is stable and tested.

### Phase 3 --- Stories and media

-   Upload lifecycle.
-   Story creation and expiry.
-   Viewer records.
-   Storage policies and cleanup.
-   Media validation and limits.

**Exit criteria:** Private media cannot be retrieved by unauthorized
users; expired stories are excluded even before cleanup.

### Phase 4 --- Messaging

-   Direct conversation creation.
-   Message requests.
-   Conversation membership.
-   Message persistence and idempotency.
-   Realtime delivery.
-   Read state and push notifications.

**Exit criteria:** Non-members and blocked users cannot read or send
messages; reconnect and retry behaviour is safe.

### Phase 5 --- Notifications, discovery and moderation

-   In-app notifications.
-   Push token lifecycle.
-   Search.
-   Reports and moderation workflows.
-   Operational dashboards and alerts.

**Exit criteria:** Notifications are durable, search respects privacy,
moderation operations are restricted and auditable.

### Phase 6 --- Production readiness

-   Load and query testing.
-   Security review and threat-model review.
-   Backup/restore exercise.
-   Rate limits and abuse controls.
-   Monitoring and alerting.
-   Privacy/deletion workflow verification.
-   Release and rollback runbooks.

**Exit criteria:** Operational owners can detect, diagnose, recover and
safely release the system.

------------------------------------------------------------------------

## 20. Key risks and mitigations

  -----------------------------------------------------------------------
  Risk                    Impact                  Mitigation
  ----------------------- ----------------------- -----------------------
  Incorrect               Cross-user access or    Prove token claims and
  Clerk/Supabase JWT      broken RLS              identity mapping before
  mapping                                         feature work

  Missing or broad RLS    Data exposure or        Deny by default;
  policies                unauthorized mutation   automated cross-user
                                                  tests

  Public media bucket     Private media leakage   Private buckets, signed
  used for private                                URLs and access-policy
  content                                         tests

  Client-supplied         IDOR / account takeover Derive identity from
  ownership fields        of records              verified token;
  trusted                                         constrain writes

  Duplicate messages on   Data inconsistency      Idempotency keys and
  retry                                           unique constraints

  Block logic differs by  Harassment or privacy   Central domain rules
  feature                 leaks                   and cross-feature tests

  Unbounded feed queries  Slow app/database       Cursor pagination,
                                                  indexes and query-plan
                                                  review

  Push failure blocks     Lost user action        Persist event first;
  social action                                   deliver push
                                                  asynchronously

  Unverified webhook      Forged account          Signature verification,
  events                  lifecycle changes       replay protection and
                                                  idempotency

  Premature services      Operational complexity  Modular monolith; split
                                                  only on measured need
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 21. Decisions requiring explicit confirmation before implementation

These are not reasons to delay writing the architecture; they are gates
before implementing the relevant feature.

1.  **Feed policy:** Chronological following feed only for MVP, or
    include public discovery posts?
2.  **Comments:** Flat comments only initially, or threaded replies?
3.  **Messaging:** One-to-one only initially, or group conversations at
    first release?
4.  **Message requests:** Which interactions are allowed before a
    request is accepted?
5.  **Story expiry:** Confirm the product's expiry duration and whether
    archives/highlights are in scope.
6.  **Media limits:** Set image/video file size, duration, format and
    per-user quotas.
7.  **Moderation:** Define launch moderation roles, report categories
    and enforcement actions.
8.  **Deletion:** Define retention for messages, reports, audit events
    and backups.
9.  **Push notifications:** Confirm provider and preview/privacy
    defaults.
10. **Search:** Confirm which profile and content fields are
    discoverable.

Use conservative defaults until the product owner approves a different
behaviour. Do not silently turn a later-release feature into an MVP
requirement.

------------------------------------------------------------------------

## 22. Architecture decision records

Create an ADR for each consequential decision. Initial records:

### ADR-001: Managed backend over a custom API server

**Status:** Accepted as initial direction\
**Decision:** Use Supabase and Edge Functions; do not create a separate
Express server initially.\
**Reason:** Lower operational complexity while retaining trusted
server-side execution and a clear path to add a dedicated API later.\
**Revisit when:** Multiple clients, complex workflows, independent
scaling or platform limitations justify a separate service.

### ADR-002: Clerk is the sole identity provider

**Status:** Accepted\
**Decision:** Use Clerk for authentication and identity; do not operate
Supabase Auth as a second independent identity provider.\
**Reason:** Avoid duplicate user/session systems and ambiguous identity
ownership.\
**Implementation gate:** Verify supported Clerk JWT integration and
claim mapping before designing final RLS expressions.

### ADR-003: PostgreSQL is the source of truth

**Status:** Accepted\
**Decision:** Store durable social data in Supabase PostgreSQL. Realtime
and client caches are delivery/presentation layers.\
**Reason:** Relational constraints and transactions fit social
relationships and conversation membership.

### ADR-004: RLS-first data access

**Status:** Accepted\
**Decision:** Every exposed table has explicit RLS policies and negative
authorization tests.\
**Reason:** Mobile clients are untrusted and must not be the final
authorization boundary.

### ADR-005: Modular monolith

**Status:** Accepted\
**Decision:** Keep domains modular within one Supabase-backed system.\
**Reason:** Preserve maintainability without premature
distributed-system complexity.

------------------------------------------------------------------------

## 23. Definition of done

A backend feature is ready for release only when all applicable items
are satisfied:

-   [ ] Product behaviour and edge cases are documented.
-   [ ] Data model and migration are reviewed.
-   [ ] Constraints and indexes are justified.
-   [ ] RLS/storage policies are enabled and tested.
-   [ ] Authentication and authorization are verified.
-   [ ] Inputs are validated at trusted boundaries.
-   [ ] Errors are safe and consistent.
-   [ ] Duplicate/retry behaviour is defined.
-   [ ] Loading, empty, offline and failure states are handled in the
    client.
-   [ ] Unit/integration/E2E tests are added at the appropriate layers.
-   [ ] Logs and operational signals are available without leaking
    sensitive data.
-   [ ] Environment variables and secrets are handled safely.
-   [ ] Documentation and generated types are updated.
-   [ ] Rollback, recovery or cleanup behaviour is understood.

------------------------------------------------------------------------

## 24. Official technical references

Implementation must use documentation matching the versions and
configuration actually selected.

-   Supabase documentation: https://supabase.com/docs
-   Supabase security and RLS:
    https://supabase.com/docs/guides/database/postgres/row-level-security
-   Supabase third-party auth:
    https://supabase.com/docs/guides/auth/third-party/overview
-   Supabase Edge Functions: https://supabase.com/docs/guides/functions
-   Supabase Storage: https://supabase.com/docs/guides/storage
-   Supabase Realtime: https://supabase.com/docs/guides/realtime
-   Clerk documentation: https://clerk.com/docs
-   Clerk Expo / React Native:
    https://clerk.com/docs/expo/getting-started/quickstart
-   Expo documentation: https://docs.expo.dev

Provider documentation and SDK APIs change. Verify current instructions,
breaking changes and supported integration paths immediately before
implementation.

------------------------------------------------------------------------

## 25. Final architecture summary

MeetU should begin as a modular, managed backend:

**Expo client → Clerk identity → Supabase PostgreSQL with RLS → Storage
and Realtime → Edge Functions for trusted workflows.**

The database is the source of truth. Clerk owns identity. PostgreSQL
owns social application data and durable integrity. RLS enforces row
access. Edge Functions handle operations that require a trusted server
boundary. Storage and Realtime support media and live experiences.

The engineering priority is not to build every feature at once. It is to
establish the identity integration, authorization model, migration
workflow, testing strategy and operational foundation first, then
deliver each product domain as a complete, secure vertical slice.