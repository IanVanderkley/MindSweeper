import { difficulties, type Difficulty } from "../constants/difficulties";
import type { Cell, GameState, Position } from "../types/game";

// Creates a covered board without mines. Waiting until the first reveal lets
// us guarantee that the first cell and all its neighbours are safe.
export function createGame(difficulty: Difficulty): GameState {
  const settings = difficulties.find((item) => item.id === difficulty);
  if (!settings) throw new Error("Unsupported difficulty");

  const board: Cell[][] = [];
  for (let row = 0; row < settings.rows; row++) {
    const cells: Cell[] = [];
    for (let column = 0; column < settings.columns; column++) {
      cells.push({
        hasMine: false,
        adjacentMines: 0,
        isRevealed: false,
        isFlagged: false,
      });
    }
    board.push(cells);
  }

  return {
    difficulty,
    rows: settings.rows,
    columns: settings.columns,
    mines: settings.mines,
    board,
    status: "ready",
    moveCount: 0,
    explodedCell: null,
  };
}

function isInside(game: GameState, row: number, column: number): boolean {
  return (
    Number.isInteger(row) &&
    Number.isInteger(column) &&
    row >= 0 &&
    row < game.rows &&
    column >= 0 &&
    column < game.columns
  );
}

// The two loops examine the eight positions surrounding a cell. Skipping
// positions outside the board avoids errors at edges and corners.
export function getNeighbours(
  game: GameState,
  row: number,
  column: number,
): Position[] {
  const neighbours: Position[] = [];
  if (!isInside(game, row, column)) return neighbours;

  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
      if (rowOffset === 0 && columnOffset === 0) continue;
      const nextRow = row + rowOffset;
      const nextColumn = column + columnOffset;
      if (isInside(game, nextRow, nextColumn)) {
        neighbours.push({ row: nextRow, column: nextColumn });
      }
    }
  }
  return neighbours;
}

// React relies on new object references to recognise state changes. Copy
// every row and cell before editing so the previous state remains unchanged.
function copyGame(game: GameState): GameState {
  return {
    ...game,
    board: game.board.map((row) => row.map((cell) => ({ ...cell }))),
  };
}

function isFinished(game: GameState): boolean {
  return game.status === "won" || game.status === "lost";
}

// This private helper changes only a newly copied game. It collects every
// allowed mine position, then samples without replacement. This guarantees
// the exact mine count without repeatedly guessing random coordinates.
function placeMines(
  game: GameState,
  firstRow: number,
  firstColumn: number,
) {
  const candidates: Position[] = [];
  for (let row = 0; row < game.rows; row++) {
    for (let column = 0; column < game.columns; column++) {
      const isSafe =
        Math.abs(row - firstRow) <= 1 &&
        Math.abs(column - firstColumn) <= 1;
      if (!isSafe) candidates.push({ row, column });
    }
  }

  for (let index = 0; index < game.mines; index++) {
    // Math.random returns a value from 0 (inclusive) to 1 (exclusive).
    // Swap the chosen position into the part of the array already used.
    // Only positions from index onward remain eligible for the next mine.
    const randomIndex =
      index + Math.floor(Math.random() * (candidates.length - index));
    const chosen = candidates[randomIndex];
    candidates[randomIndex] = candidates[index];
    candidates[index] = chosen;
    game.board[chosen.row][chosen.column].hasMine = true;
  }

  // Count adjacent mines only after all mines have been placed.
  for (let row = 0; row < game.rows; row++) {
    for (let column = 0; column < game.columns; column++) {
      const cell = game.board[row][column];
      if (cell.hasMine) continue;
      cell.adjacentMines = getNeighbours(game, row, column).filter(
        (position) => game.board[position.row][position.column].hasMine,
      ).length;
    }
  }
  game.status = "playing";
}

// Reveal the starting square, then process a list of connected empty squares.
// Numbered squares are revealed but do not add more neighbours to the list.
function revealArea(game: GameState, row: number, column: number) {
  const firstCell = game.board[row][column];
  if (firstCell.isFlagged || firstCell.isRevealed || firstCell.hasMine) return;

  firstCell.isRevealed = true;
  if (firstCell.adjacentMines !== 0) return;

  const emptyCells: Position[] = [{ row, column }];

  // New empty squares may be added as the loop runs. Mark each square
  // revealed before adding it, preventing the same square being added twice.
  for (let index = 0; index < emptyCells.length; index++) {
    const position = emptyCells[index];
    const neighbours = getNeighbours(game, position.row, position.column);

    for (const neighbour of neighbours) {
      const cell = game.board[neighbour.row][neighbour.column];
      if (cell.isFlagged || cell.isRevealed || cell.hasMine) continue;

      cell.isRevealed = true;
      if (cell.adjacentMines === 0) {
        emptyCells.push(neighbour);
      }
    }
  }
}

function checkWin(game: GameState) {
  // Flags are optional for winning: every non-mine cell must be revealed.
  if (game.status !== "playing") return;

  // If even one safe square is still covered, the game is not finished.
  for (const row of game.board) {
    for (const cell of row) {
      if (!cell.hasMine && !cell.isRevealed) return;
    }
  }
  game.status = "won";
}

function revealMine(game: GameState, row: number, column: number) {
  game.board[row][column].isRevealed = true;
  game.explodedCell = { row, column };
  game.status = "lost";
}

// Invalid actions return the original state and do not count as moves.
export function revealCell(
  game: GameState,
  row: number,
  column: number,
): GameState {
  if (isFinished(game) || !isInside(game, row, column)) return game;
  const cell = game.board[row][column];
  if (cell.isRevealed || cell.isFlagged) return game;

  const next = copyGame(game);
  if (next.status === "ready") placeMines(next, row, column);
  next.moveCount++;

  if (next.board[row][column].hasMine) {
    revealMine(next, row, column);
  } else {
    revealArea(next, row, column);
    checkWin(next);
  }
  return next;
}

export function countFlags(game: GameState): number {
  let flags = 0;
  for (const row of game.board) {
    for (const cell of row) {
      if (cell.isFlagged) flags++;
    }
  }
  return flags;
}

// Players can place flags before the first reveal. Those actions do not place
// mines or start the timer. Removing a flag is allowed even at the flag limit.
export function toggleFlag(
  game: GameState,
  row: number,
  column: number,
): GameState {
  if (isFinished(game) || !isInside(game, row, column)) return game;
  const cell = game.board[row][column];
  if (cell.isRevealed) return game;
  if (!cell.isFlagged && countFlags(game) >= game.mines) return game;

  const next = copyGame(game);
  next.board[row][column].isFlagged = !cell.isFlagged;
  next.moveCount++;
  return next;
}

// Chording is allowed only on a revealed number with the correct number of
// adjacent flags. The flags need not actually be correct: a mistaken flag
// can cause an unflagged mine to be revealed and the game to end.
export function chordCell(
  game: GameState,
  row: number,
  column: number,
): GameState {
  if (game.status !== "playing" || !isInside(game, row, column)) return game;
  const cell = game.board[row][column];
  if (!cell.isRevealed || cell.adjacentMines === 0 || cell.hasMine) return game;

  const neighbours = getNeighbours(game, row, column);
  const flags = neighbours.filter((p) => game.board[p.row][p.column].isFlagged);
  if (flags.length !== cell.adjacentMines) return game;
  const targets = neighbours.filter((p) => {
    const neighbour = game.board[p.row][p.column];
    return !neighbour.isRevealed && !neighbour.isFlagged;
  });
  if (targets.length === 0) return game;

  const next = copyGame(game);
  next.moveCount++;
  // A chord is one action. If any target contains a mine, the loss takes
  // priority over a win, even if other targets contain the last safe cells.
  const mine = targets.find((p) => next.board[p.row][p.column].hasMine);
  if (mine) {
    revealMine(next, mine.row, mine.column);
  } else {
    for (const target of targets) revealArea(next, target.row, target.column);
    checkWin(next);
  }
  return next;
}
