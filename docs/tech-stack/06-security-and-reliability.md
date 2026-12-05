# 8. Security and reliability

Security is a foundational requirement, not an optional enhancement.

## Required controls

- Secure authentication and session handling.
- Row Level Security policies for database access.
- Server-side authorisation.
- Input validation.
- File upload validation.
- Private media access where required.
- Rate limiting for sensitive operations.
- Secure secrets management.
- Account deletion and data handling workflows.
- Protection against unauthorised message access.
- Blocking and reporting enforcement.
- Appropriate logging and error handling.

## Recommended supporting tools

| Technology | Purpose | Priority |
| --- | --- | --- |
| Sentry (`@sentry/react-native`) | Crash and error monitoring | Need before production |
| Expo SecureStore | Secure local storage | Need where sensitive local values are stored |
| Supabase RLS | Database authorisation | Need if Supabase is approved |
| Supabase Edge Functions | Trusted server operations | Need where server-side logic is required |

Never expose service-role keys or other backend secrets in the mobile application.
