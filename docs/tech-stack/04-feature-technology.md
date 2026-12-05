# 6. Feature-specific technology requirements

## 6.1 Home feed and posts

Required capabilities:

- Text posts.
- Image posts.
- Video posts.
- Likes.
- Reposts.
- Comments.
- Bookmarks.
- Sharing.
- Feed pagination and refresh.

| Technology | Package | Priority |
| --- | --- | --- |
| TanStack Query | `@tanstack/react-query` | Need |
| Zod | `zod` | Need |
| Expo Image | `expo-image` | Existing |
| Expo Video | `expo-video` | Existing |
| FlashList | `@shopify/flash-list` | Might need |
| Reanimated | `react-native-reanimated` | Might need |

Use React Native `FlatList` initially. Consider FlashList if performance testing demonstrates a need.

## 6.2 Stories and media creation

Required capabilities:

- Selecting photos.
- Selecting videos.
- Capturing photos.
- Capturing videos.
- Image cropping and resizing.
- Uploading story media.
- Viewing stories.
- Story expiration.

| Technology | Package | Priority |
| --- | --- | --- |
| Expo Image Picker | `expo-image-picker` | Need |
| Expo Image Manipulator | `expo-image-manipulator` | Need |
| Expo File System | `expo-file-system` | Need |
| Expo Camera | `expo-camera` | Might need |
| Expo Video | `expo-video` | Existing |
| React Native Gesture Handler | `react-native-gesture-handler` | Might need |

Expo Image Picker should handle the initial media-selection workflow.

Expo Camera is only necessary if in-app camera capture is implemented.

## 6.3 Discover and search

Required capabilities:

- Search users.
- Search usernames.
- Search posts.
- Search hashtags.
- Search topics.
- Suggested accounts.
- Trending content.
- Follow and unfollow.

| Technology | Purpose | Priority |
| --- | --- | --- |
| TanStack Query | Server search and caching | Need |
| PostgreSQL full-text search | Search posts and captions | Need |
| PostgreSQL indexes | Search performance | Need |
| Fuse.js (`fuse.js`) | Local fuzzy search | Might need |

Search should be performed by the backend for production datasets.

## 6.4 User profiles and social graph

Required capabilities:

- Profile information.
- Profile pictures.
- User bios.
- Public and private profiles.
- Followers and following.
- Follow requests.
- Blocking users.
- Profile editing.

| Technology | Purpose | Priority |
| --- | --- | --- |
| Supabase PostgreSQL | Profile and relationship storage | Need, if Supabase is approved |
| TanStack Query | Profile data management | Need |
| Zod | Profile validation | Need |
| Expo Image Picker | Profile image selection | Need |
| Expo Image | Profile image rendering | Existing |

Privacy and relationship rules must be enforced at the backend/database layer.

## 6.5 Messaging

Initial planned capabilities:

- One-to-one messaging.
- Message requests.
- Text messages.
- Photo sharing.
- Shared MeetU posts.
- Conversation history.
- Unread message indicators.
- Basic conversation controls.

| Technology | Purpose | Priority |
| --- | --- | --- |
| Supabase Realtime | Real-time message delivery and updates | Need, if Supabase is approved |
| TanStack Query | Conversation history and cache | Need |
| Expo Image Picker | Photo attachments | Need |
| Expo File System | Media upload handling | Need |
| React Native Gifted Chat | Prebuilt chat UI | Might need |
| Stream Chat | Managed messaging alternative | Decision required if considered |

**Recommendation:** Investigate Supabase Realtime as the initial messaging solution. Do not add Stream Chat unless we decide that a managed messaging service is preferable.

Group messaging, audio/video calls, GIFs, and advanced message features are deferred.

## 6.6 Notifications

Required capabilities:

- Likes.
- Comments.
- Reposts.
- New followers.
- Mentions and tags.
- Direct messages.
- Message requests.

| Technology | Purpose | Priority |
| --- | --- | --- |
| Expo Notifications | Device push notifications | Need |
| Supabase Edge Functions | Trusted notification processing | Need, if Supabase is approved |
| TanStack Query | Notification data | Need |
| PostgreSQL | Notification persistence | Need, if Supabase is approved |

Push notifications require backend delivery logic, device-token management, and platform configuration. Expo Notifications alone is not a complete notification system.

## 6.7 Settings and preferences

Required capabilities:

- Account settings.
- Privacy and safety.
- Notification preferences.
- Light and dark appearance.
- Language preferences.
- Data usage settings.
- Help and support.

| Technology | Purpose | Priority |
| --- | --- | --- |
| AsyncStorage | Non-sensitive local preferences | Existing |
| Expo SecureStore | Secure local values when needed | Need |
| Expo Linking | External support and policy links | Existing |
| Zod | Settings validation | Might need |
| Expo Notifications | Notification preferences and permissions | Need |

Do not store authentication credentials or sensitive secrets in ordinary AsyncStorage.
