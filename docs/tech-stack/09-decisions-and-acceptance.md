# 13. Technical decisions requiring approval

The following decisions should be confirmed before their corresponding implementation work.

| Decision | Recommendation | Status |
| --- | --- | --- |
| Backend | Supabase | Proposed |
| Database | PostgreSQL | Proposed |
| Authentication | Supabase Auth | Proposed |
| Alternative authentication | Clerk | Alternative |
| Media storage | Supabase Storage | Proposed |
| Real-time messaging | Supabase Realtime | Proposed |
| Server-state management | TanStack Query | Recommended |
| Form management | React Hook Form | Recommended |
| Validation | Zod | Recommended |
| Client-state management | React state and Context initially | Recommended |
| Testing framework | Jest and React Native Testing Library | Recommended |
| Error monitoring | Sentry | Recommended |
| Product analytics | PostHog | Deferred |
| Managed chat | Stream Chat | Deferred |

# 15. Acceptance criteria

The technical stack is considered ready for implementation when:

- [ ] Existing dependencies and versions have been verified.
- [ ] Backend provider has been approved.
- [ ] Authentication provider has been approved.
- [ ] Database architecture has been reviewed.
- [ ] Storage architecture has been reviewed.
- [ ] Messaging architecture has been selected.
- [ ] Security and authorisation boundaries are defined.
- [ ] Testing tools have been selected.
- [ ] Dependency compatibility has been checked.
- [ ] The dependency roadmap has been accepted.

# Final recommendation

Build MeetU incrementally on the existing Expo, React Native, TypeScript, Expo Router, and NativeWind foundation.

Investigate Supabase as the primary backend, use TanStack Query for server state, React Hook Form and Zod for forms, and introduce Expo's media and notification libraries as their features are implemented.

Do not install every proposed library at once. Keep the architecture feature-oriented, the backend security-first, and the dependency list limited to actual requirements.
