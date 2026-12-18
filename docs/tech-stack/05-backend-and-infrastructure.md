# 7. Backend and infrastructure

## 7.1 Recommended backend: Supabase

**Status:** Proposed — requires approval.

Supabase is the recommended backend candidate because it provides several capabilities required by MeetU in one platform.

| Service | Responsibility |
| --- | --- |
| PostgreSQL | Application database |
| Supabase Auth | Authentication |
| Supabase Storage | Images and videos |
| Supabase Realtime | Live messaging and updates |
| Row Level Security | Database access control |
| Edge Functions | Trusted server-side operations |

Recommended package: `@supabase/supabase-js`

Additional React Native URL compatibility support may be required depending on the selected Supabase client configuration. Verify the current Expo-compatible setup before installation.

## 7.2 Authentication decision

Two options are under consideration.

| Option | Responsibilities | Status |
| --- | --- | --- |
| Supabase Auth | Registration, login, sessions, and recovery | Recommended |
| Supabase Auth | Authentication and session management | Selected |

**Decision required:** Select one authentication provider.

Do not implement both providers as independent authentication authorities.

- If Supabase Auth is selected, use it with the Supabase database and Row Level Security policies.
- Supabase Auth is the sole identity provider. Use the authenticated Supabase user ID as the canonical identity; enforce application-data access with PostgreSQL RLS.

## 7.3 Database

**Recommended:** PostgreSQL through Supabase.

Proposed data domains:

- Users and profiles.
- Posts.
- Post media.
- Stories.
- Comments.
- Likes.
- Reposts.
- Bookmarks.
- Follows and follow requests.
- Blocks.
- Conversations.
- Conversation participants.
- Messages.
- Notifications.
- User preferences.
- Reports and moderation records.

Database schema design must be documented before implementing production data operations.

## 7.4 Media storage

**Recommended:** Supabase Storage, if approved.

Responsibilities:

- Profile pictures.
- Post images.
- Post videos.
- Story media.
- Message attachments.

Requirements:

- Private and public storage policies where appropriate.
- File type and size validation.
- Secure upload permissions.
- Media access controls.
- Image resizing and optimisation.
- Upload progress and failure handling.

Do not store large media files directly in PostgreSQL.

## 7.5 Hosting and deployment

| Technology | Responsibility | Priority |
| --- | --- | --- |
| Expo Application Services | Native builds and app updates | Need |
| Vercel | Web services or an admin dashboard if required | Might need |
| Supabase | Backend hosting and managed services | Decision required |

Vercel is not required simply because the mobile application uses Expo.
