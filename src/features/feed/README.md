# Feed feature

The Feed feature owns the Home feed's post presentation, feed state, feed data boundary, and video playback coordination.

## Ownership

- `components/post/`: text, image, and video post UI plus shared post engagement components.
- `hooks/`: feed lifecycle and pagination hooks.
- `services/`: feed data-source adapters and future data access boundaries.
- `data/`: feed-owned demo fixtures and fixture adapters where appropriate.
- `types.ts`: feed presentation and data-source contracts.
- `video-playback-registry.ts`: shared playback coordination used by feed video cards.

The Home route in `app/(tabs)/index.tsx` composes the Feed and Stories features. It should not own post component implementations.

## Data and presentation boundary

- `FeedPostRecord` is the canonical demo/backend-facing record. It stores `authorId`, not a copied author profile.
- `demoUsers` is the independent profile fixture collection.
- `hydrateFeedPost` resolves the author at the data boundary and produces the existing `FeedPost` presentation model consumed by Text, Image and Video post components.
- `FeedDataSource` exposes cursor-based `getPage`. The local adapter slices the static fixture array and does not simulate network latency.
- `useHomeFeed` owns pagination, refresh, deduplication, loading and error state. Post components do not know which list implementation renders them.

## Current list implementation

The Home route owns one vertical React Native `FlatList`. The Stories section is its list header and owns a separate horizontal `FlatList`; no second vertical list or primary `ScrollView` is used.

Current starting configuration is documented in the Home route and should be treated as a baseline, not a measured performance claim. Profile on representative Android and iOS devices before tuning list parameters.

There is deliberately no `getItemLayout`: text length, gallery count and media dimensions make fixed offsets inaccurate.

## Video lifecycle

Video playback remains explicit. Each player claims the shared playback registry when the user presses Play. The registry pauses any previously claimed player, the list viewability callback pauses a player when its post leaves the visible set, and the player releases itself on unmount.

## Fixture validation

The dataset under the Feed fixture module is fixture-only. It is not queried by Supabase and must never be written to a production table. Keep fixture IDs unique and ensure all author/comment references resolve.

Run:

```sh
pnpm typecheck
pnpm lint
pnpm test
```
