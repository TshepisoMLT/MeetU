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
