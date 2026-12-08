# Interactive Gameplay

## Implementation

The TypeScript game engine is integrated with the React Native interface to provide fully interactive Minesweeper gameplay. All three difficulties are available without an account or internet connection.

| File | Responsibility |
|---|---|
| `src/app/practice.tsx` | Manages game state, the timer, pause functionality, gameplay controls and results. |
| `src/components/GameBoard.tsx` | Renders the board, measures the available screen width and manages zooming and scrolling. |
| `src/components/GameCell.tsx` | Displays individual cells and handles tap and long-press interactions. |
| `src/components/GameResults.tsx` | Displays the outcome and statistics of a completed game. |

## Course Concepts

The gameplay implementation builds on several React Native concepts covered throughout CPRG303, including `useState`, typed props, conditional rendering, array mapping, Pressable, ScrollView, Flexbox, StyleSheet and Expo Router.

The timer and event listeners use `useEffect` with cleanup to prevent unnecessary background activity. The underlying gameplay rules remain within the TypeScript engine rather than being duplicated throughout the React Native components.

## Changes from the Phase 2 Plan

- I chose to use zoom buttons, Fit / Center and scrolling instead of pinch-to-zoom and custom panning. This provided reliable board controls that I could properly test without access to a physical Android device.
- Flagging supports both long-press interactions and a dedicated Flag Mode. Chording supports tapping revealed numbers or using a separate Chord button.
- Incorrect flags are displayed in red rather than crossed out. A board legend identifies correct flags, incorrect flags, mines and the exploded mine.
- Results and final-board reviews are displayed within the Practice route, avoiding the need to transfer the completed board to a separate results screen.
- Manual and automatic background pausing were implemented before introducing persistent game recovery and history.
- Coaching actions were introduced later in development once the AI Coaching functionality was available.

## Testing and Validation

Gameplay was tested on an Android emulator, focusing on board interactions, timer accuracy, zooming, pause and resume functionality, and game results. Issues identified during testing were corrected and retested.

TypeScript validation and Expo dependency checks were also completed successfully.

Detailed test results are available in [Testing.md](Testing.md).