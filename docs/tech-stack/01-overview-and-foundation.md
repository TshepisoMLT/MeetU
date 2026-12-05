# 1. Purpose

This document defines the recommended technologies, frameworks, libraries, and infrastructure for MeetU Mobile.

It establishes:

- The core application technology stack.
- Libraries required for planned functionality.
- Optional libraries that may be introduced later.
- Backend and infrastructure recommendations.
- Security and testing requirements.
- Dependency management rules.
- Decisions requiring approval before implementation.

This specification does not authorise the installation of every listed dependency. Dependencies should be introduced incrementally when their corresponding functionality is implemented.

# 2. Priority definitions

| Classification | Meaning |
| --- | --- |
| Existing | Already included in the current repository. |
| Need | Required for the proposed production implementation or a specific planned capability. |
| Might need | Optional; introduce only when a technical requirement justifies it. |
| Decision required | An architectural choice that must be approved before implementation. |
| Deferred | Not required for the initial implementation. |

# 3. Current application foundation

The repository already uses the following technologies.

| Technology | Package | Status |
| --- | --- | --- |
| Expo | `expo` | Existing |
| React Native | `react-native` | Existing |
| React | `react` | Existing |
| TypeScript | `typescript` | Existing |
| Expo Router | `expo-router` | Existing |
| NativeWind | `nativewind` | Existing |
| Tailwind CSS | `tailwindcss` | Existing |
| Expo Image | `expo-image` | Existing |
| Expo Video | `expo-video` | Existing |
| AsyncStorage | `@react-native-async-storage/async-storage` | Existing |
| Expo Constants | `expo-constants` | Existing |
| Expo Font | `expo-font` | Existing |
| Expo Linking | `expo-linking` | Existing |
| React Native Safe Area Context | `react-native-safe-area-context` | Existing |
| React Native Screens | `react-native-screens` | Existing |
| Expo Vector Icons | `@expo/vector-icons` | Existing |

> **Verification needed:** this list is the specification's view of the current repository. Before implementation starts, confirm each entry against `package.json`. The root `package.json` currently lists Expo, Expo Router, React Native, React, TypeScript, Expo Constants, Expo Linking, React Native Safe Area Context, React Native Screens, and `@expo/vector-icons`. It does not list NativeWind, Tailwind CSS, Expo Image, Expo Video, AsyncStorage, or Expo Font. See the acceptance criterion "Existing dependencies and versions have been verified" in [09-decisions-and-acceptance.md](./09-decisions-and-acceptance.md).

## Foundation requirements

- Continue using Expo and React Native.
- Use TypeScript for application code.
- Use Expo Router for navigation.
- Continue using NativeWind for utility-based styling.
- Reuse existing image and video libraries.
- Preserve the existing light and dark theme implementation.
- Avoid introducing duplicate libraries that perform existing responsibilities.
