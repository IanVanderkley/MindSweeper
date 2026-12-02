# Batch 3C — Interactive Gameplay

## Implementation

Practice Mode connects the existing TypeScript game engine to a React Native interface. It supports Beginner, Intermediate, and Expert without requiring an account or internet connection.

| File | Responsibility |
|---|---|
| `src/app/practice.tsx` | Owns game state, timer, pause state, controls, and result display. |
| `src/components/GameBoard.tsx` | Renders rows and cells, measures the available width, and provides zoom and scrolling. |
| `src/components/GameCell.tsx` | Displays a cell and passes tap and long-press events to the screen. |
| `src/components/GameResults.tsx` | Displays the outcome and statistics from the completed game. |

## Course concepts

The interface uses `useState`, typed component props, conditional rendering, array mapping, Pressable, ScrollView, Flexbox, StyleSheet, and Expo Router. The timer and event subscriptions use `useEffect` with cleanup. Game rules remain in the existing engine rather than being duplicated in the interface.

## Changes from the Phase 2 plan

- The board uses zoom buttons, Fit / Center, and scrolling instead of pinch-to-zoom and custom gesture-based panning. This keeps the implementation simple and all board positions accessible.
- Flagging uses long-press or the Flag Mode toggle. Chording uses taps on revealed numbers. A separate configurable chord button has not been implemented in this batch.
- Incorrect flags are red rather than crossed out. A legend identifies correct flags, incorrect flags, mines, and the exploded mine.
- Results and final-board review are separate display states within the Practice route. This avoids duplicating or transferring the completed game state between routes.
- Manual and background pausing work during a session. Persistent recovery and history are planned for Batch 3D. Until then, leaving or restarting an unfinished game requires confirmation that progress will be lost.
- Coaching actions are deferred until the coaching functionality is implemented.

## Validation

The following manual checks were reported on the Android emulator during development:

| Development step | Reported result |
|---|---|
| 3C.1 — Playable board | 21/22 initially; Expert board reachability verified during 3C.2 |
| 3C.2 — Timer, counters, and zoom | 24/24 passed |
| 3C.3 — Pause, resume, and restart | 24/24 passed |
| 3C.4 — Results and final-board review | 22/23 initially; incorrect-flag indicator revised |
| 3C.4 — Legend correction | 7/7 passed, including the revised red incorrect-flag indicator |

Final local TypeScript validation, Expo dependency compatibility, and tracked-file whitespace checks passed. No new dependencies or engine changes were introduced. iOS testing and offline testing in airplane mode have not yet been reported. The timer records whole seconds rather than sub-second elapsed time.
