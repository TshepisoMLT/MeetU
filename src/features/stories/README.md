# Stories feature

Stories owns the Home Stories row, preview ordering, story preview models, and local story creation/viewing flows.

## Ownership

- `components/`: reusable Stories row and preview UI.
- `creation/`: story composition, draft state, media selection/validation/storage, and publishing boundary.
- `types.ts`: shared Stories domain and preview types.
- `utils/`: story ordering and expiry helpers.
- Expo Router route files in root `app/` are entry points only; feature implementation should remain here.

## Home integration

The Home screen retains one vertical feed FlatList. `StoriesSection` is supplied as its `ListHeaderComponent`, and its nested list scrolls horizontally.

Add Story is first. The current user's active story is shown separately when present. Other stories are ordered using the feature's ordering utility. Muted and unseen are independent states; muted stories are grouped after unmuted stories and retain their unseen indicator.

## Creation integration

The creation flow supports camera, gallery, text story, editing, local draft persistence, and a local story viewer. The route entry points are in `app/story-*.tsx`; domain logic and reusable UI belong to this feature.

Local draft persistence and local media handling do not imply production backend persistence, remote upload, moderation, or server-side expiry. Those require separate implementation and product decisions.

## Boundaries

- Keep Stories-specific types, hooks, services, and utilities inside this feature.
- Do not place Stories components in the global `src/components/` directory.
- Consume central theme tokens; do not create a Stories-specific colour palette.
- Keep route files thin and avoid duplicating screen logic between routes and feature modules.
