# Batch 3B — Minesweeper Game Engine

## Overview

The game engine handles the rules of Minesweeper. I kept it separate from the React Native screens so the rules can run on the phone without internet access. Both the engine and Play screen use the same difficulty settings.

## File Responsibilities

| File | Responsibility |
|---|---|
| `src/types/game.ts` | Defines TypeScript interfaces for cells, coordinates and game state. |
| `src/lib/minesweeper.ts` | Handles board creation, mine placement, neighbouring mine counts, revealing, flagging, chording and game results. |
| `src/constants/difficulties.ts` | Defines the available difficulties, board dimensions and mine counts. |

## Programming Concepts

The main programming concepts used in the engine are:

- **TypeScript interfaces:** Define the structure of game objects and their properties.
- **Two-dimensional arrays:** Represent the rows and columns of the Minesweeper board.
- **Loops:** Generate cells, calculate neighbouring mines and reveal connected empty squares.
- **Conditional statements:** Determine whether actions are valid and whether a game has been won or lost.
- **Functions:** Separate individual game operations into reusable sections of code.
- **Array methods:** Create copies of existing game data and retrieve relevant information.
- **Immutable state updates:** Return updated game objects without directly modifying existing React state.
- **Separation of concerns:** Keep gameplay logic independent of the application interface.

## Difficulty Settings

| Difficulty | Rows | Columns | Mines |
|---|---:|---:|---:|
| Beginner | 9 | 9 | 10 |
| Intermediate | 16 | 16 | 40 |
| Expert | 16 | 30 | 99 |

## Game Rules

- Mines are randomly placed after the player's first reveal.
- The first revealed square and its surrounding neighbours are guaranteed to be safe.
- Revealing an empty square automatically reveals connected empty squares and their numbered boundaries.
- Players can place and remove flags on covered squares.
- The number of flags cannot exceed the number of mines.
- Flagged squares cannot be revealed until their flags are removed.
- Chording reveals surrounding unflagged squares when the number of adjacent flags matches the revealed number.
- Incorrect flag placement can cause a loss when chording.
- A game is won when every square without a mine has been revealed.
- Revealing a mine ends the game.

## Implementation Decisions

### State Management

A valid move returns a new game state. An invalid move returns the original state. This works with React state without directly changing the existing game object.

### Board Coordinates

The board is a two-dimensional array. Rows and columns start at index 0. Each cell stores whether it has a mine, the number of mines beside it, and whether it is revealed or flagged.

### Move Tracking

Each successful reveal, flag placement, flag removal or chord counts as one move. Squares automatically revealed as part of another action do not count as separate moves.

Placing flags before the first reveal does not start the game.

### Mine Placement

Mines are placed randomly using `Math.random()` after the player's first reveal. The selected square and its neighbouring squares are excluded from possible mine locations.

### Game Results

When the player loses, the engine keeps the location of the exploded mine and the rest of the board. This lets the review screen show the finished game without changing any moves.

Completed games do not accept additional gameplay actions.

## Development Verification

All 36 independent engine checks passed during Batch 3B. Those checks were run separately from the app, so there is no automated test framework in the project.

TypeScript validation was also completed successfully using:

```bash
npm run typecheck
```

The next step after Batch 3B was to connect the engine to the board and test it on the Android emulator.

## Current Scope

Batch 3B focused on the game rules. The following features were left for later batches:

- Interactive game board
- Touch controls
- Game timer
- Pause and resume
- Victory and game-over interfaces
- Saved games
- Game history and statistics

I kept these features separate so changes to the interface would not require rewriting the game rules. See [Gameplay](Gameplay.md) and [Persistence](Persistence.md) for the later batches.
