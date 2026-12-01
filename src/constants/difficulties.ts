// A difficulty ID is restricted to these three values. This catches typos when
// a screen or the game engine requests a difficulty.
export type Difficulty = "beginner" | "intermediate" | "expert";

interface DifficultySettings {
  id: Difficulty;
  label: string;
  rows: number;
  columns: number;
  mines: number;
}

// The Play screen and the future game engine will use the same dimensions.
// Each difficulty is defined once instead of hard coding sizes in each screen.
export const difficulties: DifficultySettings[] = [
  { id: "beginner", label: "Beginner", rows: 9, columns: 9, mines: 10 },
  { id: "intermediate", label: "Intermediate", rows: 16, columns: 16, mines: 40 },
  { id: "expert", label: "Expert", rows: 16, columns: 30, mines: 99 },
];
