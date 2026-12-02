import { difficulties, type Difficulty } from "../constants/difficulties";
import type { GameState } from "../types/game";
import { get, set, STORAGE_KEYS } from "./storage";

export const HISTORY_LIMIT = 100;

export interface CompletedGame {
  id: string;
  completedAt: string;
  elapsedSeconds: number;
  game: GameState;
}

export interface GameTotals {
  games: number;
  wins: number;
  losses: number;
  winningSeconds: number;
  bestWinningSeconds: number | null;
}

export interface PracticeHistory {
  recent: CompletedGame[];
  totals: Record<Difficulty, GameTotals>;
}

// A full JSON object for every cell can exceed Android's per-value read limit.
// Store each cell as four digits (number, mine, revealed, flagged) instead.
// This keeps all 100 Expert boards small without losing any board information.
interface StoredGame extends Omit<CompletedGame, "game"> {
  game: Omit<GameState, "board"> & { board: string[] };
}

interface StoredHistory extends Omit<PracticeHistory, "recent"> {
  recent: StoredGame[];
}

function encodeResult(result: CompletedGame): StoredGame {
  const board = result.game.board.map((row) => row.map((cell) =>
    `${cell.adjacentMines}${Number(cell.hasMine)}${Number(cell.isRevealed)}${Number(cell.isFlagged)}`,
  ).join(""));
  return { ...result, game: { ...result.game, board } };
}

function decodeResult(result: StoredGame): CompletedGame {
  const game = result.game;
  const difficulty = difficulties.find((item) => item.id === game.difficulty);
  if (!difficulty || game.rows !== difficulty.rows || game.columns !== difficulty.columns ||
      game.mines !== difficulty.mines || !Array.isArray(game.board) ||
      game.board.length !== game.rows || !Number.isSafeInteger(game.moveCount) || game.moveCount <= 0) {
    throw new Error("Invalid completed board");
  }
  const board = game.board.map((row) => {
    if (typeof row !== "string" || row.length !== game.columns * 4 || !/^(?:[0-8][01]{3})+$/.test(row)) {
      throw new Error("Invalid completed board row");
    }
    const cells = [];
    for (let index = 0; index < row.length; index += 4) {
      cells.push({
        adjacentMines: Number(row[index]),
        hasMine: row[index + 1] === "1",
        isRevealed: row[index + 2] === "1",
        isFlagged: row[index + 3] === "1",
      });
    }
    return cells;
  });
  if (game.status === "lost") {
    const position = game.explodedCell;
    if (!position || !Number.isInteger(position.row) || !Number.isInteger(position.column) ||
        !board[position.row]?.[position.column]?.hasMine) throw new Error("Invalid exploded cell");
  } else if (game.explodedCell !== null) {
    throw new Error("Invalid completed board");
  }
  return { ...result, game: { ...game, board } };
}

function emptyTotals(): GameTotals {
  return { games: 0, wins: 0, losses: 0, winningSeconds: 0, bestWinningSeconds: null };
}

export function emptyHistory(): PracticeHistory {
  return {
    recent: [],
    totals: { beginner: emptyTotals(), intermediate: emptyTotals(), expert: emptyTotals() },
  };
}

// Use a timestamp and random suffix for local game identity. This is not an
// authentication token. The same ID travels with the unfinished game on recovery.
export function createGameId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Keep aggregate totals independently of the bounded list of detailed boards.
// Both are written under one storage key so a single write updates them together.
export function addCompletedGame(history: PracticeHistory, result: CompletedGame): PracticeHistory {
  const { game, elapsedSeconds } = result;
  if (game.status !== "won" && game.status !== "lost") {
    throw new Error("Only completed games belong in history");
  }
  // One active Practice game can be retried until it is saved. Its ID remains
  // in recent history during those retries, even across an application restart.
  if (history.recent.some((item) => item.id === result.id)) return history;

  const previous = history.totals[game.difficulty];
  const next = { ...previous, games: previous.games + 1 };
  if (game.status === "won") {
    next.wins++;
    next.winningSeconds += elapsedSeconds;
    next.bestWinningSeconds = previous.bestWinningSeconds === null
      ? elapsedSeconds : Math.min(previous.bestWinningSeconds, elapsedSeconds);
  } else {
    next.losses++;
  }
  return {
    recent: [result, ...history.recent].slice(0, HISTORY_LIMIT),
    totals: { ...history.totals, [game.difficulty]: next },
  };
}

// Combine difficulty totals without using averages of averages.
export function getTotals(history: PracticeHistory, difficulty?: Difficulty): GameTotals {
  if (difficulty) return history.totals[difficulty];
  const combined = emptyTotals();
  for (const total of Object.values(history.totals)) {
    combined.games += total.games;
    combined.wins += total.wins;
    combined.losses += total.losses;
    combined.winningSeconds += total.winningSeconds;
    if (total.bestWinningSeconds !== null) {
      combined.bestWinningSeconds = combined.bestWinningSeconds === null
        ? total.bestWinningSeconds : Math.min(combined.bestWinningSeconds, total.bestWinningSeconds);
    }
  }
  return combined;
}

export function getWinRate(totals: GameTotals): number {
  return totals.games === 0 ? 0 : totals.wins / totals.games * 100;
}

export function getAverageWinningSeconds(totals: GameTotals): number | null {
  return totals.wins === 0 ? null : totals.winningSeconds / totals.wins;
}

export async function loadHistory(): Promise<PracticeHistory> {
  const value = await get<StoredHistory>(STORAGE_KEYS.GAME_HISTORY);
  if (value === null) return emptyHistory();
  // Never silently replace an unreadable or incompatible history with zeroes.
  if (!Array.isArray(value.recent) || !value.totals ||
      !value.totals.beginner || !value.totals.intermediate || !value.totals.expert) {
    throw new Error("Invalid Practice history");
  }
  for (const total of Object.values(value.totals)) {
    if (![total.games, total.wins, total.losses, total.winningSeconds].every(
      (number) => Number.isSafeInteger(number) && number >= 0,
    ) || total.games !== total.wins + total.losses ||
      (total.wins === 0 ? total.bestWinningSeconds !== null || total.winningSeconds !== 0 :
        total.bestWinningSeconds === null || !Number.isSafeInteger(total.bestWinningSeconds) ||
        total.bestWinningSeconds < 0 || total.bestWinningSeconds > total.winningSeconds)) {
      throw new Error("Invalid Practice totals");
    }
  }
  if (value.recent.length > HISTORY_LIMIT || value.recent.some((item) =>
    !item || typeof item.id !== "string" || !item.id || !item.game ||
    typeof item.completedAt !== "string" || !Number.isFinite(Date.parse(item.completedAt)) ||
    (item.game.status !== "won" && item.game.status !== "lost") ||
    !["beginner", "intermediate", "expert"].includes(item.game.difficulty) ||
    !Number.isSafeInteger(item.elapsedSeconds) || item.elapsedSeconds < 0)) {
    throw new Error("Invalid completed game records");
  }
  return { totals: value.totals, recent: value.recent.map(decodeResult) };
}

// Called by the Practice provider's existing ordered write queue. Do not run
// concurrent read-modify-write operations outside that queue.
export async function recordCompletedGame(result: CompletedGame): Promise<void> {
  const history = await loadHistory();
  const next = addCompletedGame(history, result);
  if (next !== history) {
    const stored: StoredHistory = { totals: next.totals, recent: next.recent.map(encodeResult) };
    await set(STORAGE_KEYS.GAME_HISTORY, stored);
  }
}
