# MeetU Mobile — Stories Specification

**Status:** Approved product behaviour
**Platform:** Expo / React Native
**Language:** TypeScript
**Styling:** NativeWind utilities with centralised MeetU theme tokens

## 1. Placement and hierarchy

The Stories section is part of the Home feed and appears immediately below the custom MeetU Home header. Posts begin immediately after the Stories section.

The Home content order is:

1. Home header (MeetU logo on the left; Create and profile actions on the right).
2. Horizontal Stories row.
3. Post feed.

There are no Following or Discover feed-navigation tabs between Stories and posts. Discover remains a separate destination in the app's primary navigation.

## 2. Story row

- Add Story is always the first item.
- Other stories follow Add Story in the existing feed-provided order.
- The row scrolls horizontally when its content exceeds the available width.
- Hide the horizontal scroll indicator.
- Use stable story IDs as list keys.
- Keep profile imagery circular and usernames below each avatar.
- Use React Native's horizontal FlatList for native virtualised scrolling.

## 3. Story status

Unseen and muted are independent states. A story can be unseen and muted at the same time.

### Unseen

- Show a clearly distinguishable, high-contrast ring around the avatar.
- The ring must remain visually distinct in both light and dark themes.
- Do not rely on colour alone; expose the unseen state to assistive technology.

### Muted

- Group muted stories after all unmuted stories, at the end of the row.
- Show a subtle muted-speaker icon on muted story items.
- The muted icon communicates mute state independently of the unseen ring.

Muted status must not replace, suppress, or change the unseen indicator.

## 4. Component guidance

Keep the implementation reusable and focused. Suggested boundaries:

- **StoriesList**: horizontal list, ordering and Add Story placement.
- **StoryItem**: avatar, username, unseen ring and muted indicator.
- **AddStoryItem**: accessible Add Story action.

Use existing feature conventions and avoid creating duplicate abstractions if equivalent components already exist.

## 5. Theme and styling

- Use the central theme provider and useTheme hook for runtime theme values.
- Use central semantic tokens for colours, typography, spacing, dimensions and radius.
- Use NativeWind className for straightforward layout, spacing and sizing.
- Use dynamic styles for theme-dependent values and state-driven ring/icon styling.
- Do not define a feature-specific colour palette or duplicate theme tokens.
- Follow the approved Palette 6 monochrome identity.

## 6. Accessibility

- Provide a descriptive accessible label containing the username and story state.
- Expose muted state separately from unseen state.
- Ensure Add Story and each story item have accessible names and appropriate button roles.
- Maintain at least the platform-recommended 44 pt touch target.
- Ensure status remains understandable without colour alone.
- Support screen readers and both light and dark appearance.

Example labels:
- "Add to your story"
- "Sarah's story, unseen"
- "Sarah's story, unseen, muted"

## 7. Scrolling and performance

- Use a horizontal FlatList with showsHorizontalScrollIndicator={false}.
- Use stable IDs for keys.
- Keep horizontal story scrolling independent of the vertical post feed.
- Avoid nesting a vertical ScrollView inside the vertical feed.
- Size profile images appropriately and avoid unnecessary re-renders.
- Preserve native gesture behaviour on Android and iOS.

## 8. Out of scope

This specification does not add unapproved story features, story ranking rules, viewer behaviour, expiry rules, backend integration, or new creation flows. Those are separate product and implementation decisions.

## 9. Acceptance criteria

- [ ] Add Story is the first item.
- [ ] Stories appear immediately below the Home header.
- [ ] Posts appear immediately after Stories.
- [ ] No Following or Discover feed tabs appear between Stories and posts.
- [ ] Stories scroll horizontally and hide the scroll indicator.
- [ ] Unseen stories have a distinct, high-contrast ring.
- [ ] Muted stories are grouped at the end.
- [ ] Muted stories display a subtle muted-speaker icon.
- [ ] Muted and unseen states can be shown simultaneously.
- [ ] Components use central theme tokens and reusable boundaries.
- [ ] Accessible labels communicate username, unseen state and muted state.
- [ ] Light and dark appearance are supported.
