# 4. Recommended application architecture

The application should use a feature-oriented architecture.

This is the proposed target architecture, not a description of folders already implemented.

```
meetu-mobile/
├── app/
│   ├── (tabs)/
│   ├── auth/
│   ├── create/
│   ├── conversation/
│   ├── profile/
│   └── _layout.tsx
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── navigation/
│   │   └── shared/
│   │
│   ├── features/
│   │   ├── feed/
│   │   ├── stories/
│   │   ├── discovery/
│   │   ├── profiles/
│   │   ├── social-graph/
│   │   ├── content-creation/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   ├── moderation/
│   │   └── settings/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── backend/
│   │   ├── media/
│   │   └── analytics/
│   │
│   ├── hooks/
│   ├── theme/
│   ├── types/
│   ├── utils/
│   └── config/
│
├── assets/
├── docs/
├── tests/
└── package.json
```

## Architectural principles

1. Keep screens and navigation inside `app/`.
2. Keep feature-specific logic inside `src/features/`.
3. Keep reusable UI components inside `src/components/`.
4. Keep backend clients and external integrations inside `src/lib/`.
5. Keep shared TypeScript definitions inside `src/types/`.
6. Keep design tokens and theme logic inside `src/theme/`.
7. Avoid direct database calls from UI components.
8. Keep backend access behind feature-level services or repositories.
9. Keep business rules out of presentation components.
10. Introduce abstractions only when they solve a real maintenance or testing problem.
