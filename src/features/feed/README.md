# Home feed architecture

## Data and presentation boundary

- `FeedPostRecord` is the canonical demo/backend-facing record. It stores `authorId`, not a copied author profile.
- `demoUsers` is the independent profile fixture collection.
- `hydrateFeedPost` resolves the author at the data boundary and produces the existing `FeedPost` presentation model consumed by Text, Image and Video post components.
- `FeedDataSource` exposes cursor-based `getPage`. The local adapter slices the static fixture array and does not simulate network latency.
- `useHomeFeed` owns pagination, refresh, deduplication, loading and error state. Post components do not know which list implementation renders them.

## Current list implementation

The Home route owns one vertical React Native `FlatList`. The Stories section is its list header and owns a separate horizontal `FlatList`; no second vertical list or primary `ScrollView` is used.

Current starting configuration:

| Property | Value | Reason |
| --- | ---: | --- |
| `initialNumToRender` | 5 | Keep first paint bounded while showing several cards. |
| `maxToRenderPerBatch` | 5 | Avoid large synchronous batches of mixed media cards. |
| `updateCellsBatchingPeriod` | 50 ms | Moderate batching cadence. |
| `windowSize` | 7 | Conservative render window for variable-height cards. |
| `removeClippedSubviews` | `false` | Avoid clipping issues with variable-height content and video surfaces until device profiling proves it safe. |

There is deliberately no `getItemLayout`: text length, gallery count and media dimensions make fixed offsets inaccurate. These values are an initial baseline, not measured performance claims. Profile on representative Android and iOS devices before tuning them.

## Video lifecycle

Video playback remains explicit. Each player claims the shared playback registry when the user presses Play. The registry pauses any previously claimed player, the list viewability callback pauses a player when its post leaves the visible set, and the player releases itself on unmount.

## Future FlashList migration

A FlashList migration should be limited to the Home route's list adapter:

1. Keep `FeedDataSource`, `FeedPostRecord`, hydrated `FeedPost` and `useHomeFeed` unchanged.
2. Keep `TextOnlyPost`, `ImageOnlyPost`, `VideoOnlyPost` and shared engagement components list-agnostic.
3. Replace the vertical `FlatList` in the route with the selected FlashList API and preserve the same `data`, stable post key, renderer, Stories header, refresh, pagination and viewability contracts.
4. Verify recycler behavior with stateful post controls and media players; ensure recycled cells do not retain another post's local state or player.
5. Re-profile render-window size, memory, image decode work and scroll responsiveness on representative devices before choosing FlashList-specific tuning.

Keep the Stories horizontal list independent. Do not migrate merely because the feed has 60 demo records; consider it only if profiling with production-like data identifies a real FlatList limitation.


# MeetU dummy feed dataset

## Public API

Import demo fixtures from `@/data/dummy`:

- `dummyUsers`, `getDummyUserById(userId)`
- `dummyComments`, `getDummyCommentById(commentId)`, `getDummyCommentsByPostId(postId)`
- `dummyTextPosts`, `dummyImagePosts`, `dummyVideoPosts`
- `dummyPosts`, `getDummyPostById(postId)`

The dataset is fixture-only. It is not queried by Supabase and must never be written to a production table.

## Structure

- `users.json`: fictional South African profiles, stored independently.
- `comments.json`: comment records reference users and posts by ID.
- `text-posts.json`, `image-posts.json`, `video-posts.json`: typed post fixtures. Each post stores comment IDs, not duplicated comment records.
- `users.ts`, `comments.ts`, `posts.ts`: typed loaders and lookup functions. `posts.ts` resolves comment IDs once and exports the combined, newest-first collection.
- `src/data/mock-data.ts`: compatibility adapter that hydrates the normalized records into the view models consumed by existing post components. Keep UI components independent of fixture storage.

Add new demo content by adding records to the relevant JSON fixture. Keep IDs unique, ensure all author/comment references resolve, and keep `engagement.comments` equal to the number of referenced comments. The Home Feed does not need to change.

## Media references

No post gallery or video files are currently bundled in the repository. Image fixtures therefore use fixed, sized HTTPS image CDN references from the existing Unsplash image set; profile avatars use fixed Unsplash CDN portrait references. They are not generated per render.

Video fixtures use three fixed sample resources:
- 5-second H.264 test clip: `https://loremfile.dev/mp4/720p-5s.mp4`
- 33.04-second Big Buck Bunny trailer: `https://docs.evostream.com/sample_content/assets/bun33s.mp4`
- 52.21-second Sintel trailer: `https://docs.evostream.com/sample_content/assets/sintel1m720p.mp4`

Durations are taken from the sample media documentation. These are remote demo assets, not locally bundled media; runtime availability still depends on the upstream hosts. Replace them with approved, licensed local assets before production use.

## Data model and UI adapter

Canonical records use shared discriminated models from `src/types/post.ts`. Each record stores `authorId`, nested engagement counts, bookmark/interaction flags, and a real `comments` array after loading. Image and video records add their own media properties.

The adapter hydrates authors and comment authors at the data boundary and maps the canonical model into the existing flat props expected by Text, Image and Video post components. This preserves the approved UI without embedding fixture data in components.

## Validation

Run:

```sh
pnpm typecheck
pnpm lint
pnpm test
```

The dataset integrity tests inspect the actual JSON fixtures for counts, uniqueness, references, comment consistency, gallery coverage, media metadata, engagement values and ISO timestamps. They validate URL shape and documented metadata; they do not perform live CDN availability checks or device playback tests.
