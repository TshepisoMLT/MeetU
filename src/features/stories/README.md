# Stories feature

Stories owns the Home Stories Row, preview ordering, story preview models and the Story Creation entry sheet.

## Data model

- `StoryItem` is an image, video or text item with its own publication and expiry timestamps.
- `StorySequence` groups a user's published items. Appending a new item should add it to the end; existing item timestamps remain unchanged.
- `StoryPreview` contains only row presentation data and does not expose full story content.

`getActiveStoryItems` filters expired items at the preview boundary. It does not mutate sequences or extend expiry.

## Home integration

The Home screen retains one vertical feed FlatList. `StoriesSection` is supplied as its `ListHeaderComponent`, and its nested list scrolls horizontally.

Add Story is always first. Your Story is shown separately when the current user's active sequence has items. Other stories are sorted by unmuted/muted grouping, then unseen/viewed within each group. Muted and unseen are independent fields.

## Creation integration

`StoryCreationSheet` is an in-screen overlay, not a React Native Modal. It supports backdrop dismissal, downward pan dismissal and Android back dismissal. Selection invokes the typed `onSelect` callback only after the close animation completes.

The current app does not contain dedicated camera capture, device media picker, Text Story editor or Story Viewer routes. The sheet therefore exposes the typed action callback; the Home integration reports those destinations as not yet available rather than routing to unrelated screens. Implement the destination screens separately and connect them through `StoryCreationAction`.

No backend persistence, media processing, upload or viewer lifecycle is implemented.

## Viewer

The immersive Story Viewer is a separate Expo Router screen at `app/story-viewer.tsx`. It receives the row's ordered sequence IDs and uses the shared expiry utility to exclude unavailable items. Playback and navigation details, including service boundaries and current limitations, are documented in [viewer/README.md](./viewer/README.md).
