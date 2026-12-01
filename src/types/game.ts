import type { Difficulty } from "../constants/difficulties";

// Coordinates use zero-based indexes, just like JavaScript arrays.
export interface Position {
  row: number;
  column: number;
}

export interface Cell {
  hasMine: boolean;
  adjacentMines: number;
  isRevealed: boolean;
  isFlagged: boolean;
}

export type GameStatus = "ready" | "playing" | "won" | "lost";

// All information required to describe a game is kept in one object.
// The board is a two-dimensional array: board[row][column].
export interface GameState {
  difficulty: Difficulty;
  rows: number;
  columns: number;
  mines: number;
  board: Cell[][];
  status: GameStatus;
  moveCount: number;
  explodedCell: Position | null;
}
