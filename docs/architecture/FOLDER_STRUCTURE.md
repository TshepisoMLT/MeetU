# Folder structure

This is the intended organisation for the current MeetU application. It is a guide to ownership, not a requirement to create empty placeholder folders.

```text
MeetU/
├── app/                         # Expo Router routes and layouts
│   ├── (tabs)/
│   ├── conversation/
│   └── ...route entry points
├── assets/                      # Fonts, app icons, and static images
├── docs/                        # Product, architecture, and implementation docs
├── src/
│   ├── components/              # Cross-feature UI and global navigation
│   │   ├── navigation/
│   │   └── ui/
│   ├── features/
│   │   ├── feed/
│   │   │   ├── components/
│   │   │   │   └── post/
│   │   │   ├── hooks/
│   │   │   ├── data/
│   │   │   ├── screens/
│   │   │   ├── types/
│   │   │   │   ├── comment.ts
│   │   │   │   └── post.ts
│   │   │   ├── types.ts
│   │   │   └── utils/
│   │   ├── stories/
│   │   │   ├── components/
│   │   │   ├── creation/
│   │   │   ├── screens/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── data/
│   │   │   ├── types.ts
│   │   │   └── utils/
│   │   ├── messages/
│   │   │   ├── components/
│   │   │   ├── screens/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── data/
│   │   │   ├── types.ts
│   │   │   └── utils/
│   │   ├── discovery/
│   │   ├── profiles/
│   │   ├── settings/
│   │   ├── notifications/
│   │   ├── social-graph/
│   │   └── moderation/
│   ├── lib/                     # Infrastructure adapters
│   ├── theme/                   # Central theme and semantic tokens
│   ├── shared/                  # Truly cross-feature types/hooks/utils
│   └── data/                    # Truly cross-feature fixtures only
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── .github/                     # CI and repository automation
```

## Current migration notes

- Expo Router routes remain in root `app/`; do not relocate them to `src/app/`.
- Keep route modules thin: they should re-export the owning feature screen rather than contain screen UI or feature-specific logic.
- Feature screen implementations belong in `src/features/<feature>/screens/`. Current screen ownership includes Feed, Stories, Messages, Settings, Discovery, Profiles, Content Creation, and Notifications.
- Use the owning feature for placeholder screens too; a placeholder is still a screen implementation, not a reason to put feature UI in the route layer.
- Feed-owned UI components live in `src/features/feed/components/`, including the Home-only header in `home-header/` and post components in `post/`.
- Feed-owned post and comment domain records live in `src/features/feed/types/`; keep them out of the global `src/types/` directory.
- `src/components/post/index.ts` remains temporarily as a deprecated compatibility barrel. New imports should use `@/features/feed/components/post`.
- Stories-specific components and creation logic remain inside `src/features/stories/`; do not add Stories UI to the shared component layer.
- Messages remains the canonical messaging feature; do not introduce a parallel `messaging/` module.
- The existing central theme structure remains in `src/theme/`.
- Cross-feature domain types such as the shared User model remain in `src/types/` until a dedicated shared-domain boundary is established.
- Feature screen extraction and further data/type consolidation should happen incrementally, with import and route tests after each move.
