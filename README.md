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
- AsyncStorage (local persistence)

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

Practice does not need any environment variables right now. I will update this section when the online features are added.

## Development Status

I am currently working on Phase 3 (App Development).

Working so far:

- Five main tabs and navigation between screens.
- Practice on Beginner, Intermediate and Expert.
- Pause, resume and recovery of unfinished games.
- Lifetime statistics and the last 100 completed boards.
- Read-only board review and saved gameplay settings.
- Offline Practice without an account.

I have tested Practice on the Android emulator, including in airplane mode. I have not tested iOS yet. Accounts, online storage, Ranked and Coaching are still to come.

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
- [GitHub Kanban Board](https://github.com/users/IanVanderkley/projects/1)
- [GitHub Issues](https://github.com/IanVanderkley/MindSweeper/issues)

## References and Attributions

- [CPRG303 React Native Course Demos](https://github.com/ashx3s/cprg-303-rn-demos) — Course examples and coding conventions.
- [Expo Documentation](https://docs.expo.dev/) — Application framework and development tools.
- [React Native Documentation](https://reactnative.dev/docs/getting-started) — Native components and application development.
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/) — File-based navigation.
- [AsyncStorage documentation](https://react-native-async-storage.github.io/async-storage/) — Local storage API.
- [Expo Starter License](docs/EXPO-STARTER-LICENSE)
