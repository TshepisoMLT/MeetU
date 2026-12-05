# 5. Core application dependencies

## 5.1 Server-state management

**Recommended:** TanStack Query
**Package:** `@tanstack/react-query`
**Priority:** Need

Responsibilities:

- Fetching feed data.
- Fetching user profiles.
- Loading conversations.
- Managing comments and replies.
- Caching server responses.
- Pagination and infinite scrolling.
- Refreshing stale data.
- Optimistic social interactions.
- Handling loading and error states.

Use TanStack Query for server state rather than creating a custom global data-fetching system.

## 5.2 Form management

**Recommended:** React Hook Form
**Package:** `react-hook-form`
**Priority:** Need

Responsibilities:

- Registration and login forms.
- Profile editing.
- Post creation.
- Story metadata.
- Account settings.
- Search and filtering forms where appropriate.

## 5.3 Validation

**Recommended:** Zod
**Package:** `zod`
**Priority:** Need

Responsibilities:

- Form validation.
- API response validation.
- Profile data validation.
- Post and comment validation.
- Message input validation.
- Configuration validation.

Validation must also happen at trusted backend boundaries. Client-side validation is not a substitute for server-side validation.

## 5.4 Client-side state

**Recommended:** React state and Context initially
**Priority:** Need

Use React state and Context for local UI state and shared application preferences.

**Optional:** Zustand
**Package:** `zustand`
**Priority:** Might need

Introduce Zustand only if shared client-side state becomes difficult to manage through local state and Context.

Do not introduce Redux Toolkit without a specific architectural requirement.
