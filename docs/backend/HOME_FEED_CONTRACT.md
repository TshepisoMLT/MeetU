# Home feed database contract

**Status:** Initial contract for the first Supabase-backed Home feed  
**Identity:** Supabase Auth only  
**Schema:** \`public\`  
**Migration:** \`20261221080000_feed_foundation.sql\`

## 1. Release scope

The first backend-backed feed supports:

- Reading published posts from public profiles.
- Liking and unliking posts.
- Reposting and undoing reposts.
- Bookmarking and removing bookmarks.
- Creating and deleting comments; editing a user's own comment.
- Liking and unliking comments shown in the latest-comment preview.
- Reading aggregate counts and the current user's interaction state.

The native share sheet remains a client-side operating-system action; it does not create a database record.

The first release does **not** implement post publishing, post editing, media uploads, follow relationships, private-profile follower access, blocks, mutes, moderation workflows, comment replies, or Realtime delivery. Those require separate approved contracts.

## 2. Identity and profile provisioning

\`auth.users.id\` is the canonical MeetU user identifier. The migration creates \`public.profiles\` with a one-to-one foreign key to \`auth.users\`.

A database trigger provisions a minimal profile for new accounts and the migration backfills existing accounts. Until profile onboarding is implemented, generated values are:

- \`username\`: \`meetu_\` followed by the first ten hexadecimal characters of the Auth user UUID.
- \`display_name\`: \`MeetU User\`.
- \`is_private\`: \`false\`.

Users may update their own username, display name, avatar URL and privacy setting. The profile table currently contains only basic feed identity fields; do not add sensitive profile attributes under its current authenticated-read policy.

## 3. Visibility and authorization matrix

| Requester | Public-profile published post | Private-profile post |
|---|---|---|
| Anonymous | Denied | Denied |
| Authenticated non-author | Read and interact | Denied |
| Post author | Read own post | Read own post outside the Home feed |
| Authenticated feed query | Included | Excluded |

The \`home_feed_posts\` view explicitly filters \`profiles.is_private = false\`, including when the requester is the author. This ensures private-profile posts never appear in the first Home feed release. The base \`posts\` table still permits an author to read their own post for later profile-management work.

Profiles default to public, matching the current product default. Changing a profile to private immediately removes its posts from the Home feed and prevents other users from reading or interacting with those posts through the API.

The \`profiles\` table is limited to basic identity fields and is readable by authenticated users so that public feed comments and interaction summaries can render author identity. Private profile content and follower-only access are not implemented by this contract.

## 4. Data model

| Table | Purpose | Client access |
|---|---|---|
| \`profiles\` | Basic identity and \`is_private\` | Read authenticated; update own row |
| \`posts\` | Text/image/video post metadata and publication state | Read visible posts only |
| \`post_media\` | Ordered media metadata and future Storage object paths | Read when parent post is visible |
| \`post_likes\` | One like per user per post | Read visible; insert/delete own |
| \`post_reposts\` | One repost per user per post | Read visible; insert/delete own |
| \`post_bookmarks\` | One bookmark per user per post | Read/insert/delete own |
| \`comments\` | Comment body and ownership | Read visible; insert/delete own; update own body/deletion state |
| \`comment_likes\` | One like per user per comment | Read visible; insert/delete own |

Interaction tables use composite primary keys to prevent duplicate likes, reposts, bookmarks and comment likes. The database derives ownership from \`auth.uid()\`; the client-supplied \`user_id\` or \`author_id\` must match the authenticated user.

Comment bodies are limited to 500 characters. Text post bodies are limited to 5,000 characters. Image/video captions are limited to 2,200 characters.

Post and media publishing are deliberately not granted to the mobile client in this migration. The current Create flow and secure media upload lifecycle must be designed before those writes are enabled.

## 5. Feed read contract

The mobile data source should query \`public.home_feed_posts\`, not assemble counts from multiple client requests.

The view returns:

- Post ID, type, creation timestamp, text or caption.
- Basic author identity.
- Like, repost and comment counts.
- Current user's liked, reposted and bookmarked flags.
- Up to three recent liker identities for the existing likes summary.
- Ordered media metadata.
- The latest non-deleted comment, its author, like count and current-user like state.

The canonical ordering is \`created_at DESC, id DESC\`. Pagination must use a stable compound cursor containing both values. Do not use offset pagination for the unbounded feed.

\`post_media.storage_path\` is metadata only. This migration does not create a Storage bucket or Storage policies, so the mobile app must not assume that a path is publicly readable. Media upload and signed/public URL resolution are a separate backend phase.

## 6. Authorization invariants

1. No anonymous role has API privileges on these tables or the feed view.
2. Every exposed table has RLS enabled.
3. An authenticated user cannot forge another user's identity in an interaction or comment.
4. A user can remove only their own interaction records.
5. Bookmarks are private to their owner.
6. A user cannot read or interact with another user's private-profile posts.
7. Unique constraints make interaction writes idempotent at the database boundary; the client should treat duplicate insert conflicts as already-applied state where appropriate.
8. No service-role or database credential is included in the Expo application.

## 7. Required verification

\`supabase/tests/database/feed_rls.test.sql\` covers:

- RLS enabled on each application table.
- Private-profile post visibility for author and non-author.
- Home feed exclusion of private-profile posts.
- Successful public-post likes, reposts, bookmarks and comments.
- Duplicate like, repost and bookmark rejection.
- Rejection of private-post interactions.
- Rejection of forged user IDs and comment authors.
- Comment likes.
- Bookmark isolation.
- Anonymous read denial.

Run the database suite with the Supabase CLI (\`supabase test db\`) against a clean local database after applying migrations. Also run the repository's lint, TypeScript and unit-test scripts. Hosted migration application alone is not evidence that the RLS test suite or mobile integration passes.
