# MindSweeper

**PLAY. LEARN. IMPROVE.**

MindSweeper is my individual project for CPRG303 (Mobile Application Development) at SAIT. I want to make a Minesweeper game that helps players practise, see how they're improving, learn the logic behind moves and compete in Ranked Mode.

Practice works offline without an account. Ranked and AI Coaching require an account, a completed player profile and an internet connection. The app is free, with no ads or in-app purchases.

## Developer

- Ian Vanderkley (individual CPRG303 project)

## Technologies

- React Native
- Expo
- Expo Router
- TypeScript
- React Native StyleSheet
- Expo Vector Icons
- AsyncStorage (local persistence and login sessions)
- Supabase Auth, PostgreSQL and Edge Functions
- OpenAI API (server-side coaching)
- React Hook Form and Zod (form validation)

## Installation and Setup

### Prerequisites

- Node.js and npm (use a version compatible with the Expo SDK in `package.json`)
- Git
- Android Studio with an Android emulator, or a compatible Android device with Expo Go

### Clone the Repository

```bash
git clone https://github.com/IanVanderkley/MindSweeper.git
cd MindSweeper
```

### Install Dependencies

```bash
npm ci
```

### Configure Online Features (Optional for Practice)

Copy `.env.example` to `.env.local` before starting Expo if you want to test online features. See [Environment Variables](#environment-variables) below.

### Run the Application

```bash
npm start
```

Start an Android emulator in Android Studio, then press `a` in the Expo terminal to launch the application. If you change `.env.local`, restart Expo.

Alternatively, scan the QR code using a compatible Expo Go installation.

### Check TypeScript

```bash
npm run typecheck
```

### Check Dependencies

```bash
npx expo install --check
```

## Environment Variables

Practice does not need any environment variables. To use accounts, online profiles, Ranked, the leaderboard and AI Coaching, copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. Use the values supplied in the Brightspace submission for grading, or the project dashboard under Connect for your own backend. The publishable key must start with `sb_publishable_`.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Do not use a secret key or database password in the app.

For a new backend, apply the versioned SQL migrations in `supabase/migrations/`, deploy the `coaching` Edge Function with JWT verification, and configure `OPENAI_API_KEY` in Supabase Edge Function Secrets. Never include the OpenAI key in the app. The existing project already has the migrations and function deployed.

The built-in Supabase email service has recipient and rate limits. A confirmed demo account will be provided separately for grading. Password recovery and custom SMTP are deferred.

## Development Status

The Phase 3 core MVP is implemented. Final submission verification is tracked in [Testing.md](docs/phase-3/Testing.md).

Implemented features:

- Five main tabs and navigation between screens.
- Practice on Beginner, Intermediate and Expert.
- Pause, resume and recovery of unfinished games.
- Lifetime statistics and the last 100 completed boards.
- Read-only board review and saved gameplay settings.
- Offline Practice without an account.
- Email registration, confirmation, sign-in, sign-out and saved login sessions.
- Database-backed player profiles with unique usernames.
- Intermediate Ranked matches, ten placements, fixed RP changes, demotion protection and an Omniscient leaderboard.
- AI Coaching chatbot and completed Practice game feedback with a shared ten-request daily limit.

I tested Practice, authentication, Ranked, the leaderboard and AI Coaching on the Android emulator. All 55 reported Batch 3F checks passed, including the seven integration regression checks. I have not tested iOS or completed the final clean-install verification yet. Practice history stays on the device and Ranked outcomes are client-reported. See [Scope Changes](docs/phase-3/ScopeChanges.md) for significant changes from Phase 2 and [Testing](docs/phase-3/Testing.md) for test results and limitations.

## Phase 2 Design Materials

- [User Flows](docs/phase-2/UserFlows.md)
- [Interface Scope](docs/phase-2/InterfaceScope.md)
- [Design Standards](docs/phase-2/DesignStandards.md)
- [UI Mockups](design/mockups/)
- [Branding Assets](design/assets/branding/)

## Project Documentation

- [Architecture](ARCHITECTURE.md)
- [Game Engine](docs/phase-3/GameEngine.md)
- [Gameplay](docs/phase-3/Gameplay.md)
- [Local persistence](docs/phase-3/Persistence.md)
- [Authentication and profiles](docs/phase-3/Authentication.md)
- [Ranked and leaderboard](docs/phase-3/Ranked.md)
- [AI Coaching](docs/phase-3/Coaching.md)
- [Scope changes from Phase 2](docs/phase-3/ScopeChanges.md)
- [Testing summary and final verification](docs/phase-3/Testing.md)
- [AI usage documentation](AI-USAGE.md)
- [GitHub Kanban Board](https://github.com/users/IanVanderkley/projects/1)
- [GitHub Issues](https://github.com/IanVanderkley/MindSweeper/issues)

## References and Attributions

- [CPRG303 React Native Course Demos](https://github.com/ashx3s/cprg-303-rn-demos) — Course examples and coding conventions.
- [Expo Documentation](https://docs.expo.dev/) — Application framework and development tools.
- [React Native Documentation](https://reactnative.dev/docs/getting-started) — Native components and application development.
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/) — File-based navigation.
- [AsyncStorage documentation](https://react-native-async-storage.github.io/async-storage/) — Local storage API.
- [Supabase React Native quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native) — Authentication setup.
- [Sign-up form assignment](https://github.com/IanVanderkley/Sign-Up-Form-with-validation) — Form validation patterns.
- [AI-Coach (INTP302)](https://github.com/IanVanderkley/AI-Coach) — Related Minesweeper project; concept, branding context and rank tier names informed MindSweeper. The mobile implementation uses React Native, Expo Router and mobile-specific persistence and controls. See AI-USAGE.md for the development and code reuse disclosure.
- [Supabase documentation](https://supabase.com/docs) — PostgreSQL, RLS, database functions and Edge Functions.
- [OpenAI API documentation](https://platform.openai.com/docs) — Server-side coaching requests.
- [Expo Starter License](docs/EXPO-STARTER-LICENSE)
