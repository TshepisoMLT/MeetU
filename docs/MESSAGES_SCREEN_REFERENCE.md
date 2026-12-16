# Messages Screen — Visual Reference

**Status:** Reference captured; implementation pending.

The Messages screen reference supplied on 16 December 2026 is intended to guide the future MeetU Messages overview implementation. It establishes the visual hierarchy and the key list-row patterns; it is not a request to change the current Messages screen in this documentation task.

## Reference asset

Expected repository asset path:

`docs/design-references/messages-screen-reference.png`

The original image is an 852 × 1846 portrait screenshot. The screenshot should be committed at the path above so this document can embed it directly:

`![MeetU Messages screen reference](./design-references/messages-screen-reference.png)`

> Asset upload limitation: the available GitHub repository integration in this session can create text files and Git blobs, but the uploaded image bytes cannot be transferred to the repository through the available file actions. The screenshot is present in this conversation, but is not yet committed to the repository. Do not treat the expected path as an existing asset until it is uploaded.

## Visible structure

1. **Header:** large “Messages” title, compose action and notification bell with an unread indicator.
2. **Search:** full-width rounded search field below the header.
3. **Conversation list:** vertically scrolling rows with circular avatars, conversation title, latest-message preview and right-aligned timestamp.
4. **Unread state:** unread conversation has a prominent unread dot; the first avatar also shows a green online indicator.
5. **Group conversations:** group rows use a group avatar treatment and participant name in the message preview.
6. **Row separators:** thin, subtle horizontal dividers separate conversations.
7. **Bottom navigation:** existing four tabs — Home, Discover, Messages, Settings — with Messages selected.

## Implementation notes

- Preserve MeetU's central theme tokens, Inter typography, Lucide icon library and existing tab navigation.
- Keep compose and notifications in the Messages header; do not add the global Home header.
- Keep search directly below the header.
- Use the existing conversation data model and user profile data when implementing; screenshot names and message previews are visual examples, not production seed data.
- Preserve accessible touch targets, avatar fallbacks, unread/online state distinction, and safe-area handling.
- This document records the reference only. It does not authorize changes to Messages UI or behaviour by itself.
