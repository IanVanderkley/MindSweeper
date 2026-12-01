# MindSweeper

**PLAY. LEARN. IMPROVE.**

MindSweeper is a mobile Minesweeper application developed for CPRG303 — Mobile Application Development at SAIT.

The application is designed to help players practise Minesweeper, track their improvement, learn logical deductions, and compete through Ranked Mode.

Practice Mode is designed to work offline without requiring an account. The application will be free to use, with no advertisements or in-app purchases.

## Developer

- Ian Vanderkley (individual CPRG303 project)

## Technologies

- React Native
- Expo
- Expo Router
- TypeScript
- React Native StyleSheet
- Expo Vector Icons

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

### TypeScript Validation

```bash
npm run typecheck
```

### Dependency Validation

```bash
npx expo install --check
```

## Environment Variables

The current application foundation does not require environment variables. This section will be updated when online services are implemented.

## Development Status

Phase 3 — Application Development

The current development foundation includes application branding, shared UI components, five-tab navigation, difficulty selection, and stack navigation.

The core Minesweeper engine has been implemented separately from the interface. Interactive gameplay, persistence, statistics, authentication, Ranked Mode, and coaching are planned for subsequent development batches.

## Phase 2 Design Materials

- [User Flows](docs/phase-2/UserFlows.md)
- [Interface Scope](docs/phase-2/InterfaceScope.md)
- [Design Standards](docs/phase-2/DesignStandards.md)
- [UI Mockups](design/mockups/)
- [Branding Assets](design/assets/branding/)

## Project Documentation

- [Architecture](ARCHITECTURE.md)
- [Game Engine](docs/phase-3/GameEngine.md)
- [GitHub Kanban Board](https://github.com/users/IanVanderkley/projects/1)
- [GitHub Issues](https://github.com/IanVanderkley/MindSweeper/issues)

## References and Attributions

- [CPRG303 React Native Course Demos](https://github.com/ashx3s/cprg-303-rn-demos) — Course examples and coding conventions.
- [Expo Documentation](https://docs.expo.dev/) — Application framework and development tools.
- [React Native Documentation](https://reactnative.dev/docs/getting-started) — Native components and application development.
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/) — File-based navigation.
- [Expo Starter License](docs/EXPO-STARTER-LICENSE)

