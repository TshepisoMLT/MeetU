# 11. Proposed dependency roadmap

## Phase 1 — Application foundation

- TanStack Query.
- React Hook Form.
- Zod.
- Backend client after backend approval.
- Authentication integration after provider selection.
- Jest and React Native Testing Library.
- ESLint configuration.

## Phase 2 — Core social functionality

- Expo Image Picker.
- Expo Image Manipulator.
- Expo File System.
- Backend media storage.
- Feed and social interaction services.
- Profile and follow services.
- Discover search.

## Phase 3 — Messaging and notifications

- Realtime messaging.
- Message requests.
- Photo attachments.
- Notification persistence.
- Expo Notifications.
- Backend notification delivery.

## Phase 4 — Production readiness

- Sentry.
- Security testing.
- Database policy testing.
- EAS build configuration.
- Release and deployment workflow.
- End-to-end testing.

## Phase 5 — Optional enhancements

- FlashList.
- Reanimated enhancements.
- Advanced gesture interactions.
- PostHog analytics.
- Advanced media processing.
- Managed chat infrastructure if justified.

# 12. Dependency management rules

1. Use pnpm as the package manager.
2. Respect the existing Expo SDK and React Native versions.
3. Use `npx expo install` for Expo-compatible native dependencies where applicable.
4. Check library compatibility before installing native packages.
5. Do not install duplicate libraries for the same responsibility.
6. Keep dependencies updated through controlled changes.
7. Avoid unnecessary packages.
8. Document why each significant dependency exists.
9. Test native builds after introducing native dependencies.
10. Commit the lockfile with dependency changes.
11. Do not upgrade Expo SDK or React Native as part of unrelated feature work.
12. Avoid installing optional dependencies before the feature requiring them is approved.

# 14. Out of scope for the initial technical implementation

Unless separately approved, do not introduce:

- Audio or video calling.
- Live streaming.
- Complex recommendation or machine-learning systems.
- Microservices.
- Kubernetes.
- Multiple backend providers.
- Multiple authentication providers.
- A custom chat server.
- A custom animation framework.
- Advanced analytics infrastructure.

The initial architecture should remain modular without becoming unnecessarily complex.
