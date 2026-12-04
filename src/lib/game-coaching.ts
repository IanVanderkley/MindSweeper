import type { GameState } from "../types/game";

// Use only completed-board facts. A final snapshot cannot tell us which moves
// were guesses or reconstruct the order in which the player made decisions.
export function summarizeCompletedBoard(game: GameState) {
  if (game.status !== "won" && game.status !== "lost") {
    throw new Error("Coaching feedback requires a completed game.");
  }
  let safeRevealed = 0;
  let correctFlags = 0;
  let incorrectFlags = 0;
  for (const row of game.board) {
    for (const cell of row) {
      if (!cell.hasMine && cell.isRevealed) safeRevealed++;
      if (cell.isFlagged) {
        if (cell.hasMine) correctFlags++;
        else incorrectFlags++;
      }
    }
  }
  return {
    safeRevealed,
    safeTotal: game.rows * game.columns - game.mines,
    correctFlags,
    incorrectFlags,
  };
}

export function buildGameFeedbackQuestion(game: GameState, elapsedSeconds: number): string {
  const summary = summarizeCompletedBoard(game);
  return `Review my completed ${game.difficulty} Practice Minesweeper game. Outcome: ${game.status}. ` +
    `Board: ${game.rows}x${game.columns}, ${game.mines} mines. Time: ${elapsedSeconds} seconds. ` +
    `Moves: ${game.moveCount}. Safe squares revealed: ${summary.safeRevealed}/${summary.safeTotal}. ` +
    `Correct flags at finish: ${summary.correctFlags}; incorrect flags: ${summary.incorrectFlags}. ` +
    "Give concise feedback and two specific practice tips based on these facts. " +
    "Do not infer individual moves, guesses, or the cause of a loss from the final snapshot.";
}
