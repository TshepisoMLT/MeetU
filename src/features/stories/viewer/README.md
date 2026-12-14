# Story Viewer

The viewer is a full-screen Expo Router route at `/story-viewer`, opened from the existing Stories Row. It receives the ordered sequence IDs from the row so previous/next person navigation preserves that order.

## Playback

- Image and text items use a five-second elapsed-time timer, refreshed at 10 Hz to keep the progress indicator smooth without an unnecessarily tight render loop.
- The timer stores elapsed time across pause, app backgrounding, keyboard presentation and route focus loss.
- Video items use the installed Expo SDK 58 `expo-video` player. Playback progress comes from `timeUpdate`, and navigation waits for `playToEnd`.
- Each video player is keyed to its story item and released by `useVideoPlayer` when the item leaves the viewer.
- Active items are filtered through the shared `getActiveStoryItems` expiry utility. If an item or sequence expires while open, the viewer resolves to the next available item/person or closes.

## Navigation

- Tapping left/right advances or rewinds within a sequence; sequence boundaries move to the adjacent person's last/first item as appropriate.
- Horizontal swipes change people and start their first active item.
- The order is supplied by the Stories Row (Your Story first when active, followed by the row's existing unmuted/muted ordering).
- The route is presented as a full-screen modal stack screen and close returns to the previous route.

## Integration status and limitations

The repository currently has no authenticated identity provider, messaging implementation, moderation/social-graph service, story backend, or story URL/share service. The existing `currentUser` is a development fixture, not an authenticated session.

- Likes use an in-memory development store keyed by story item ID and user ID. They are not persisted or shared across devices. The likers sheet is only shown for the current user's sequence. Production must enforce owner authorization in the backend, not in this client gate.
- Replies pass a typed payload containing recipient, sequence and item IDs to `StoryReplyGateway`. The current adapter intentionally rejects because there is no DM flow to reuse; no messages are created and no message-request/privacy rules are bypassed.
- Share calls the typed `StoryShareGateway`; its current adapter rejects because there is no privacy-aware story URL or supported share destination.
- The three-dot menu offers Report Story and Mute User for other people's stories, calling the typed `StoryModerationGateway`; its current adapter rejects because moderation/social-graph services do not exist. Owner-only story management actions are not shown to other users.
- The demo current user is used for local interaction testing. Replace it with the authenticated session identity before enabling production interactions.

No new dependencies were added. The existing SDK-compatible `expo-video`, `expo-image`, `react-native-safe-area-context`, Expo Router and React Native responder APIs are reused.
