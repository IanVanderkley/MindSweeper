import { createGameId } from "./game-history";
import { difficulties } from "../constants/difficulties";
import type { GameState } from "../types/game";
import { get, remove, set, STORAGE_KEYS } from "./storage";

// GameState contains the actual board, including mine locations. Save the
// timer and control state alongside it rather than generating a new board.
export interface SavedGame {
  // Optional for older saved games created before unique game IDs were introduced.
  gameId?: string;
  game: GameState;
  elapsedSeconds: number;
  flagMode: boolean;
}

// JSON parsing alone cannot guarantee the data matches our TypeScript types.
// Check the shape before handing a recovered board to the game components.
export function isSavedGame(value: unknown): value is SavedGame {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const saved = value as Partial<SavedGame>;

  if (
    saved.gameId !== undefined &&
    (typeof saved.gameId !== "string" || !saved.gameId)
  ) {
    return false;
  }

  const game = saved.game;

  if (!game || typeof game !== "object") {
    return false;
  }

  // Check the saved board dimensions and mine count against the
  // shared difficulty configuration used when creating new games.
  const difficulty = difficulties.find(
    (item) => item.id === game.difficulty,
  );

  if (
    !difficulty ||
    game.rows !== difficulty.rows ||
    game.columns !== difficulty.columns ||
    game.mines !== difficulty.mines
  ) {
    return false;
  }

  // Only unfinished games can be recovered. Completed games belong
  // in the separate Practice history rather than the active save.
  if (game.status !== "ready" && game.status !== "playing") {
    return false;
  }

  if (
    !Number.isInteger(game.moveCount) ||
    game.moveCount <= 0 ||
    game.explodedCell !== null
  ) {
    return false;
  }

  if (
    typeof saved.elapsedSeconds !== "number" ||
    !Number.isInteger(saved.elapsedSeconds) ||
    saved.elapsedSeconds < 0 ||
    typeof saved.flagMode !== "boolean"
  ) {
    return false;
  }

  if (!Array.isArray(game.board) || game.board.length !== game.rows) {
    return false;
  }

  let mines = 0;
  let flags = 0;

  // Validate each row and cell before restoring the board. Count mines
  // and flags directly instead of trusting separate stored totals.
  for (const row of game.board) {
    if (!Array.isArray(row) || row.length !== game.columns) {
      return false;
    }

    for (const cell of row) {
      if (
        !cell ||
        typeof cell.hasMine !== "boolean" ||
        typeof cell.isRevealed !== "boolean" ||
        typeof cell.isFlagged !== "boolean" ||
        !Number.isInteger(cell.adjacentMines) ||
        cell.adjacentMines < 0 ||
        cell.adjacentMines > 8 ||
        (cell.isRevealed && (cell.hasMine || cell.isFlagged))
      ) {
        return false;
      }

      // A ready board has not received its first reveal, so mines
      // and adjacent mine counts must not have been generated yet.
      if (
        game.status === "ready" &&
        (cell.hasMine || cell.isRevealed || cell.adjacentMines !== 0)
      ) {
        return false;
      }

      if (cell.hasMine) {
        mines++;
      }

      if (cell.isFlagged) {
        flags++;
      }
    }
  }

  // Ready games have no mines and an elapsed time of zero.
  // Playing games must contain the exact mine count for their difficulty.
  return (
    flags <= game.mines &&
    (game.status === "ready"
      ? mines === 0 && saved.elapsedSeconds === 0
      : mines === game.mines)
  );
}

export async function loadSavedGame(): Promise<SavedGame | null> {
  const value = await get<unknown>(STORAGE_KEYS.SAVED_GAME);

  if (value === null) {
    return null;
  }

  if (!isSavedGame(value)) {
    throw new Error("Invalid saved Practice game");
  }

  // Older saves may not contain a game ID. Assign and persist one
  // before recovery so completed results can be identified consistently.
  if (!value.gameId) {
    value.gameId = createGameId();
    await writeSavedGame(value);
  }

  return value;
}

export async function writeSavedGame(
  saved: SavedGame | null,
): Promise<void> {
  if (saved === null) {
    await remove(STORAGE_KEYS.SAVED_GAME);
  } else {
    await set(STORAGE_KEYS.SAVED_GAME, saved);
  }
}
