# MindSweeper

MindSweeper is my project for CPRG303 (Mobile Application Development) at SAIT. It is a mobile Minesweeper game where players can practice, track their progress, compete for a position on the leaderboard and improve their gameplay through AI Coaching.

The app is free to play and does not contain ads or in-app purchases. Players can access Practice Mode without creating an account or connecting to the internet.

## Developer

- Ian Vanderkley

## Features

### Practice Mode

- Beginner, Intermediate and Expert difficulties.
- Offline gameplay without an account.
- Pause, resume and recovery of unfinished games.
- Lifetime statistics, including win rate and winning times.
- Game history containing the last 100 completed games.
- Review completed game boards.

### Ranked Mode

- Competitive games played on Intermediate difficulty.
- Ten placement matches to determine your starting rank.
- Ranking system ranging from Copper to Omniscient.
- Rating progression, promotions and demotion protection.
- Public leaderboard for Omniscient players.
- Personal global position after completing placements.

### AI Coaching

- Ask questions about Minesweeper patterns, strategies and game mechanics.
- View statistics and request feedback on completed Practice games.
- Up to ten AI requests per account each day.

### Accounts and Settings

- Account registration and email authentication.
- Unique player usernames.
- Saved login sessions.
- Customizable flagging and chording controls.
- Gameplay preferences saved locally.

Ranked Mode and AI Coaching require an account, a completed player profile and an internet connection.

## Technologies

- React Native
- Expo
- Expo Router
- TypeScript
- React Native StyleSheet
- Expo Vector Icons
- AsyncStorage
- Supabase Auth
- PostgreSQL
- Supabase Edge Functions
- OpenAI API
- React Hook Form
- Zod

## Installation and Setup

### Prerequisites

- Node.js and npm compatible with the project's Expo SDK (developed and tested using Node.js v24.20.0 and npm v12.2.0)
- Git
- Android Studio with an Android emulator, or an Android device with a compatible version of Expo Go

### 1. Clone the repository

```bash
git clone https://github.com/IanVanderkley/MindSweeper.git
cd MindSweeper
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

This step is only required for online features. Practice Mode can be used without configuring environment variables.

Copy `.env.example` to `.env.local` and enter the Supabase project URL and publishable key provided in the assignment submission.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

The existing Supabase database and Coaching Edge Function are already configured. A new backend is not required to run the application.

### 4. Run the application

```bash
npm start
```

Open an Android emulator through Android Studio and press `a` in the Expo terminal to launch MindSweeper.

You can also scan the QR code using a compatible version of Expo Go on an Android device.

Restart Expo after making changes to `.env.local`.

## Development Checks

Check for TypeScript errors:

```bash
npm run typecheck
```

Check Expo dependency compatibility:

```bash
npx expo install --check
```

## Backend Configuration

MindSweeper uses Supabase to manage authentication, player profiles, Ranked progression, the leaderboard and AI Coaching.

The existing backend is already configured and can be accessed using the environment variables provided with the project submission.

For anyone looking to set up their own backend, the database migrations are available in `supabase/migrations/`, along with the Coaching Edge Function in `supabase/functions/coaching/`. Setting up a separate backend requires applying the migrations, deploying the Edge Function with JWT verification enabled and configuring the `OPENAI_API_KEY` through Supabase's Edge Function Secrets.

AI requests are handled through the backend rather than directly from the application to prevent exposing the OpenAI API key or other private credentials.

The project currently uses Supabase's default email service, which has limitations on email delivery and account confirmation. I recommend using a confirmed account when testing the application's online features.

## Testing and Project Scope

MindSweeper was developed and tested using an Android emulator. Testing covered gameplay, saved games, statistics, authentication, Ranked Mode, the leaderboard, AI Coaching and gameplay settings.

Following the final code review, I completed 73 additional manual regression checks, all of which passed. TypeScript validation, Expo dependency compatibility and Deno validation of the Coaching Edge Function also passed.

Some features from my original Phase 2 plans were changed or removed during development. I decided to focus on completing the core features rather than having a larger application with unfinished functionality.

Practice history and statistics are stored locally on the device. Ranked rating changes are handled by the backend, but match outcomes are reported by the application.

More information about these decisions and the testing process can be found in:

- [Scope Changes](docs/phase-3/ScopeChanges.md)
- [Testing](docs/phase-3/Testing.md)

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
- [Local Persistence](docs/phase-3/Persistence.md)
- [Authentication and Profiles](docs/phase-3/Authentication.md)
- [Ranked and Leaderboard](docs/phase-3/Ranked.md)
- [AI Coaching](docs/phase-3/Coaching.md)
- [Scope Changes](docs/phase-3/ScopeChanges.md)
- [Testing](docs/phase-3/Testing.md)
- [AI Usage](AI-USAGE.md)

## Project Management

- [GitHub Kanban Board](https://github.com/users/IanVanderkley/projects/1)
- [GitHub Issues](https://github.com/IanVanderkley/MindSweeper/issues)

## References and Attributions

- [CPRG303 React Native Course Demos](https://github.com/ashx3s/cprg-303-rn-demos)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase React Native Quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [My Sign-Up Form Assignment](https://github.com/IanVanderkley/Sign-Up-Form-with-validation)
- [Expo Starter License](docs/EXPO-STARTER-LICENSE)

MindSweeper shares its concept, design inspiration and rank names with my related [INTP302 AI-Coach project](https://github.com/IanVanderkley/AI-Coach). The mobile application uses React Native with navigation, gameplay controls and local storage adapted for mobile devices.

See [AI-USAGE.md](AI-USAGE.md) for more information.
