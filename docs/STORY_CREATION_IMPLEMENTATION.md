# Story Creation Implementation

## Current delivery boundary

Story creation uses typed local drafts and local sequence persistence. The repository does not configure an authentication provider, Supabase client, story database schema, or storage bucket. This implementation therefore uses the existing development identity fixture and AsyncStorage only. The UI describes the result as saved on this device; it does not claim that a story has been published to an account or uploaded.

## Flow

1. Add Story opens the Story Creation form sheet.
2. Camera opens an in-app Expo Camera route. Camera permission is requested from the explanation state; microphone permission is requested only when recording.
3. Gallery requests media-library access and selects images/videos in picker order.
4. Text Story creates a typed text item with a live preview.
5. The editor supports item selection, ordering, removal, caption editing, and positionable text overlays.
6. Save validates the draft and appends items to the current author's active local sequence. Each new item receives its own publication and 24-hour expiry timestamps; existing item timestamps are retained.
7. The Stories Row reads the active local sequence and routes it to a lightweight sequence viewer.

## Limits

- Maximum 10 items per draft.
- Maximum video duration: 60 seconds.
- Maximum reported media size: 100 MB per item.
- Story item lifetime: 24 hours.
- Selected media is copied into MeetU's app document directory before the draft is saved, so draft and sequence references do not depend on temporary picker/camera cache files.
- Media edits are metadata; source files are not destructively modified.

Local sequence saves include a draft idempotency key so retrying after an interrupted local cleanup does not append the same draft twice.

## Backend work required before production

- Approve and configure the authentication provider.
- Resolve the authenticated account ID from the provider, not from the client fixture.
- Approve the story sequence/item schema and migrations.
- Configure a private story media storage bucket and ownership policies.
- Implement authenticated uploads and metadata writes at the trusted backend boundary.
- Define how private media URLs are refreshed and how expired items are cleaned up.

## Platform notes

Expo SDK 58 uses expo-camera ~58.0.14, expo-image-picker ~58.0.10, and expo-file-system ~58.0.18. Camera and microphone usage strings and Android audio-recording permission are configured in app.json. A native development build may be needed if the installed Expo Go client does not include the matching SDK modules.

## Verification

Run pnpm install --no-frozen-lockfile, pnpm typecheck, pnpm lint, pnpm test, and pnpm dlx expo-doctor after pulling this branch. Device verification is required for camera permission states, capture, video recording, gallery order, app backgrounding, and playback.
