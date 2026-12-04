# MindSweeper

**PLAY. LEARN. IMPROVE.**

MindSweeper is my individual project for CPRG303 (Mobile Application Development) at SAIT. I want to make a Minesweeper game that helps players practise, see how they're improving, learn the logic behind moves and eventually compete in Ranked Mode.

Practice works offline without an account. The app will be free, with no ads or in-app purchases.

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
- Supabase Auth and PostgreSQL
- React Hook Form and Zod (form validation)

## Installation and Setup

### Prerequisites

- Node.js
- npm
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

### Run the Application

```bash
npm start
```

Press `a` in the Expo terminal to launch the application on a running Android emulator.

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

Practice does not need any environment variables. To use accounts and online profiles, copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. These values can be found in the project dashboard under Connect. Do not use a secret key or database password in the app.

The built-in Supabase email service has recipient and rate limits. A confirmed demo account will be provided separately for grading. Password recovery and custom SMTP are deferred.

## Development Status

I am currently working on Phase 3 (App Development).

Working so far:

- Five main tabs and navigation between screens.
- Practice on Beginner, Intermediate and Expert.
- Pause, resume and recovery of unfinished games.
- Lifetime statistics and the last 100 completed boards.
- Read-only board review and saved gameplay settings.
- Offline Practice without an account.
- Email registration, confirmation, sign-in, sign-out and saved login sessions.
- Database-backed player profiles with unique usernames.

I have tested Practice on the Android emulator, including in airplane mode. I have not tested iOS yet. I have also completed the basic authentication and profile checks on Android. Ranked, Coaching and full cross-device Practice sync are still to come.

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
- [Persistence and scope changes](docs/phase-3/Persistence.md)
- [Authentication and profiles](docs/phase-3/Authentication.md)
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
- [Expo Starter License](docs/EXPO-STARTER-LICENSE)
