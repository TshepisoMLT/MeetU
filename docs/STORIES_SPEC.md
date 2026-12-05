# MeetU Mobile: Stories Section Technical Specification

**Status:** Proposed, pending approval
**Feature:** Home screen stories
**Platform:** Expo / React Native
**Language:** TypeScript
**Styling:** NativeWind / Tailwind CSS

---

## 1. Purpose

The Stories section lets users view temporary visual content shared by people they follow.

It appears near the top of the MeetU Home screen, directly below the Home Header and above the Feed Navigation. It is a horizontally scrollable collection of user stories.

## 2. Layout and Structure

The Stories section contains:

- An Add Story item.
- Followed users' profile pictures.
- Usernames displayed below profile pictures.
- Visual indicators distinguishing viewed and unseen stories.

### Display order

1. Add Story always appears first.
2. Followed users' stories appear after Add Story.
3. Stories follow a consistent ordering rule, to be finalised when feed behaviour is implemented.

### Visual requirements

- Circular profile pictures.
- Consistent profile image dimensions.
- Usernames centred underneath profile pictures.
- Consistent spacing between story items.
- Monochrome styling in both light and dark modes.
- Horizontal scrolling when stories exceed the available screen width.
- No permanently visible horizontal scrollbar.

## 3. Horizontal Scrolling Implementation

Use React Native's built-in `FlatList` with horizontal scrolling enabled.

Recommended configuration:

- `horizontal: true`
- `showsHorizontalScrollIndicator: false`
- `keyExtractor`: a stable story ID.
- `renderItem`: a reusable `StoryItem` component.
- `contentContainerStyle`: consistent horizontal padding and item spacing.

Use NativeWind classes for component styling wherever practical.

No additional carousel or gesture library is required for the initial implementation.

## 4. Proposed Component Architecture

```
src/
└── features/
    └── stories/
        ├── components/
        │   ├── StoriesList.tsx
        │   └── StoryItem.tsx
        ├── hooks/
        │   └── useStories.ts
        └── types/
            └── story.types.ts
```

### StoriesList.tsx

- Render the horizontal story collection.
- Display Add Story as the first item.
- Render followed users' stories.
- Handle story item selection.
- Support horizontal scrolling.
- Provide consistent spacing and layout.

### StoryItem.tsx

- Display the user's profile picture.
- Display the username.
- Show the appropriate story status indicator.
- Handle story selection.
- Adapt to the active theme.

### useStories.ts

- Provide story data.
- Manage loading and empty states.
- Expose story status information.
- Prepare the feature for future backend integration.

### story.types.ts

Define TypeScript types for story data and story status.

## 5. Story Status Indicators

Stories must visually distinguish viewed content from unseen content. Both indicators must work in light and dark modes.

### Unseen stories

- Monochrome double-ring indicator.
- Sufficient contrast against the active theme.
- Consistent with the approved MeetU visual identity.

### Viewed stories

- Single muted border.
- Reduced visual emphasis compared with unseen stories.

## 6. Story Interactions

| Interaction         | Expected behaviour                 |
| ------------------- | ---------------------------------- |
| Select Add Story    | Open the story creation flow       |
| Select unseen story | Open the story viewer              |
| Select viewed story | Open the story viewer              |
| Swipe horizontally  | Scroll through available stories   |

The story viewer and creation flow are developed separately.

## 7. Home Screen Integration

The Stories section must integrate into the main Home feed without conflicting vertical scrolling behaviour.

```
HomeScreen
│
└── Vertical FlatList
    │
    ├── ListHeaderComponent
    │   ├── HomeHeader
    │   ├── StoriesList
    │   └── FeedNavigation
    │
    └── Feed Posts
        ├── PostCard
        ├── PostCard
        └── PostCard
```

- The main feed uses a vertical `FlatList`.
- The Stories section uses its own horizontal `FlatList`.
- Do not wrap the main vertical feed in another vertical `ScrollView`, and do not introduce unnecessary nested vertical scrolling.
- The horizontal Stories list scrolls independently from the vertical feed.

## 8. Performance Requirements

- Stable keys for story items.
- Appropriately sized profile images.
- Avoid unnecessary re-rendering.
- Use `FlatList` virtualised rendering.
- Smooth scrolling on Android and iOS.
- Handle empty and loading states.
- Gestures must not interfere with vertical feed scrolling.

## 9. Accessibility Requirements

- Accessible labels for story items.
- The username is included in each accessibility label.
- Each label states whether the story has been viewed.
- Touch targets are sufficiently large.
- Appropriate contrast in both themes.
- Screen reader support.

Example accessibility label: "Sarah's story, unseen."

## 10. Design System Requirements

The Stories section follows the approved MeetU design system:

- Icon library: Lucide.
- Icon appearance: mixed, with outline icons by default and filled icons for appropriate active states.
- Font family: Inter.
- Visual identity: Palette 6 monochrome.
- Theme support: light and dark.
- Styling: NativeWind.
- Profile images: circular.
- Story indicators: monochrome.

All colours, typography, spacing and dimensions use centralised theme tokens.

## 11. Acceptance Criteria

- [ ] Stories appear below the Home Header.
- [ ] Add Story always appears first.
- [ ] Followed users' stories appear horizontally.
- [ ] Usernames appear below profile pictures.
- [ ] Horizontal scrolling works smoothly.
- [ ] Horizontal scrollbar is hidden.
- [ ] Unseen stories have a double-ring indicator.
- [ ] Viewed stories have a muted single-border indicator.
- [ ] Selecting a story opens the story viewer flow.
- [ ] Selecting Add Story opens the creation flow.
- [ ] The component supports light and dark themes.
- [ ] The component follows the MeetU design system.
- [ ] Accessibility labels are provided.
- [ ] The component works on Android and iOS.

## 12. Final Technical Recommendation

Implement the Stories section using React Native's built-in horizontal `FlatList`. This gives native scrolling, virtualised rendering, efficient performance and straightforward integration with the Home feed.

Avoid adding unnecessary dependencies for the initial release. The Stories section should remain a reusable, independent feature that can later integrate with the backend, story viewer and content creation systems.

**Next milestone:** finalise the Stories visual design, approve the story indicators, then implement the component within the existing MeetU architecture.
