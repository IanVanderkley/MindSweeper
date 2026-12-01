# Batch 3B — Minesweeper Game Engine

## Overview

The Minesweeper game engine contains the rules and logic required to play the game. It is separated from the React Native interface and runs entirely on the player's device, allowing Practice Mode to work without an internet connection.

The game engine uses the same difficulty settings as the Play screen to maintain consistency throughout the application.

## File Responsibilities

| File | Responsibility |
|---|---|
| `src/types/game.ts` | Defines TypeScript interfaces for cells, coordinates and game state. |
| `src/lib/minesweeper.ts` | Handles board creation, mine placement, neighbouring mine counts, revealing, flagging, chording and game results. |
| `src/constants/difficulties.ts` | Defines the available difficulties, board dimensions and mine counts. |

## Programming Concepts

The game engine applies several programming concepts:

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

The engine returns a new game state when a valid action occurs. Invalid actions return the original state without making changes.

This supports React's state management approach and prevents existing game data from being unintentionally modified.

### Board Coordinates

The board uses a two-dimensional array with zero-based row and column indexes. Each cell stores whether it contains a mine, its neighbouring mine count, and whether it is revealed or flagged.

### Move Tracking

Each successful reveal, flag placement, flag removal or chord counts as one move. Squares automatically revealed as part of another action do not count as separate moves.

Placing flags before the first reveal does not start the game.

### Mine Placement

Mines are placed randomly using `Math.random()` after the player's first reveal. The selected square and its neighbouring squares are excluded from possible mine locations.

### Game Results

When a player loses, the game state retains the location of the revealed mine and the remaining board information. This allows the gameplay and game review screens to display the final board without modifying the recorded moves.

Completed games do not accept additional gameplay actions.

## Development Verification

The initial game engine was checked independently during development, with all 36 logic checks passing. The submitted project does not include the separate automated test infrastructure.

TypeScript validation was also completed successfully using:

```bash
npm run typecheck
```

Further gameplay verification will be performed manually using the Android emulator once the interactive game board is implemented.

## Current Scope

This development batch focuses on the core Minesweeper rules. The following features will be implemented separately:

- Interactive game board
- Touch controls
- Game timer
- Pause and resume
- Victory and game-over interfaces
- Saved games
- Game history and statistics

Keeping these responsibilities separate makes the application easier to understand, maintain and debug.