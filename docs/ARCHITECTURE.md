# MeetU application architecture

## Architectural model

MeetU uses a feature-first architecture with Expo Router as the navigation layer.

- `app/` contains route entry points and navigator layouts.
- `src/features/<feature>/` owns feature-specific screens, components, hooks, services, data, types, and utilities.
- `src/components/` contains only UI that is genuinely reusable across independent features, plus global navigation UI.
- `src/theme/` owns semantic design tokens, theme definitions, and theme providers.
- `src/data/` is reserved for data shared across multiple features; feature-specific fixtures belong to their owning feature.
- `src/lib/` contains infrastructure integrations and low-level adapters, not feature presentation logic.
- `tests/` contains automated tests organised by test scope.

## Route-to-feature boundary

Expo Router requires route files in the configured root `app/` directory. Do not move routes to `src/app/`.

A route should be a small adapter between URL/navigation state and a feature screen. Substantial UI and domain logic should live under the owning feature's `screens/`, `components/`, `hooks/`, and `services/` directories.

Dynamic route segments remain in the route layer, for example `app/conversation/[conversationId].tsx`. Pass validated route parameters into the owning feature screen.

## Feature ownership

A feature owns its implementation details. For example:

- Feed owns post cards, post media renderers, engagement UI, feed hooks, feed data-source contracts, and playback coordination.
- Stories owns story preview UI, creation flows, draft/media services, story types, and ordering/expiry utilities.
- Messages owns conversation UI, inbox/search components, conversation state, local persistence, and message-specific types.

Do not create a second feature directory for the same capability. A shared component should be extracted only when more than one feature has a real use for it and its API can be independent of either feature's domain.

## Import direction

Preferred dependency direction:

1. Route layer imports feature screen/entry exports.
2. A feature screen composes components and hooks from its own feature.
3. Feature modules may consume shared UI, theme tokens, and infrastructure abstractions.
4. Shared modules must not import from a feature.
5. Feature modules should not reach into another feature's private implementation. If a capability is shared, define a deliberate public interface or move the genuinely shared primitive to an appropriate shared module.

Avoid circular imports and deep cross-feature imports.

## Naming and placement

- Use `components/` for reusable presentational components.
- Use `screens/` for full feature screens rendered by route files.
- Use `hooks/` for React hooks.
- Use `services/` for I/O, persistence, and data-source adapters.
- Use `data/` for local fixtures and static feature data.
- Use `types/` or a small `types.ts` for feature-owned contracts.
- Use `utils/` for pure, feature-specific helper functions.
- Avoid creating empty directories until there is a concrete file to place in them.

## Migration policy

Architecture refactors should be incremental. Preserve route paths, public component contracts, approved UI behaviour, and working feature logic. Use compatibility exports only where they make a migration safe; remove deprecated exports after all consumers have moved.

See [FOLDER_STRUCTURE.md](./FOLDER_STRUCTURE.md) for the current target layout and migration boundaries.
