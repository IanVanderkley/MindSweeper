# Batch 3C — Interactive Gameplay

## Implementation

Batch 3C connects the TypeScript game engine to the actual game screen. All three difficulties work without an account or internet connection.

| File | Responsibility |
|---|---|
| `src/app/practice.tsx` | Owns game state, timer, pause state, controls, and result display. |
| `src/components/GameBoard.tsx` | Renders rows and cells, measures the available width, and provides zoom and scrolling. |
| `src/components/GameCell.tsx` | Displays a cell and passes tap and long-press events to the screen. |
| `src/components/GameResults.tsx` | Displays the outcome and statistics from the completed game. |

## Course concepts

I used the same React Native concepts we covered in class: `useState`, typed props, conditional rendering, array mapping, Pressable, ScrollView, Flexbox, StyleSheet and Expo Router. The timer and event listeners use `useEffect` with cleanup. The game rules stay in the engine instead of being repeated in the screen.

## Changes from the Phase 2 plan

- I went with zoom buttons, Fit / Center and scrolling instead of pinch-to-zoom and custom panning. This was simpler to build while still letting players reach every square.
- Flagging uses long-press or the Flag Mode toggle. Chording uses taps on revealed numbers. The separate Chord button was added later in Batch 3D.
- Incorrect flags are red rather than crossed out. A legend identifies correct flags, incorrect flags, mines, and the exploded mine.
- Results and final-board review use the same Practice route. There is no need to pass the finished board to another screen for this part of the game.
- Manual and background pausing were added in 3C. At that point, leaving or restarting an unfinished game meant losing progress after confirmation. Batch 3D added saved-game recovery and history.
- Coaching actions are deferred until the coaching functionality is implemented.

## Validation

These are my Android emulator test results from Batch 3C:

| Development step | Result |
|---|---|
| 3C.1 — Playable board | 21/22 initially; Expert board reachability verified during 3C.2 |
| 3C.2 — Timer, counters, and zoom | 24/24 passed |
| 3C.3 — Pause, resume, and restart | 24/24 passed |
| 3C.4 — Results and final-board review | 22/23 initially; incorrect-flag indicator revised |
| 3C.4 — Legend correction | 7/7 passed, including the revised red incorrect-flag indicator |

TypeScript, Expo dependency and Git whitespace checks passed at the end of 3C. This batch did not add dependencies or change the engine. The timer uses whole seconds. Airplane-mode testing was completed in Batch 3D; iOS has not been tested. See [Persistence](Persistence.md) for those results.
