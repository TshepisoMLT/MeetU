# 9. Testing and quality assurance

## Recommended testing stack

| Technology | Package | Priority |
| --- | --- | --- |
| Jest | `jest` | Need |
| Expo Jest preset | `jest-expo` | Need |
| React Native Testing Library | `@testing-library/react-native` | Need |
| User Event | `@testing-library/user-event` where supported by the test setup | Might need |
| Maestro | External mobile E2E test tooling | Might need |
| ESLint | `eslint` and compatible Expo configuration | Need |
| Prettier | `prettier` | Might need |

## Testing requirements

- Unit tests for utility functions and business rules.
- Component tests for reusable UI.
- Integration tests for API and data interactions.
- Authentication and authorisation tests.
- Database policy tests.
- Media upload tests.
- Messaging tests.
- Navigation tests.
- End-to-end tests for important user journeys.

The existing repository currently uses Node's built-in test runner for a small set of tests. Moving to Jest should be a deliberate testing-tooling change, not an assumption that the current tests are already configured for it.

# 10. Analytics and monitoring

| Technology | Purpose | Priority |
| --- | --- | --- |
| Sentry | Errors and crash monitoring | Need before production |
| PostHog | Product analytics | Might need |
| Expo Application Services | Build and update monitoring | Need for release workflow |

Analytics must respect user privacy and applicable data-protection requirements.

Avoid collecting unnecessary personal information or sensitive user content.
