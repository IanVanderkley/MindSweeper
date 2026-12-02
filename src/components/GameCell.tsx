import { Pressable, StyleSheet, Text } from "react-native";
import { colours } from "../constants/colours";
import type { Cell } from "../types/game";

interface GameCellProps {
  cell: Cell;
  size: number;
  row: number;
  column: number;
  disabled: boolean;
  finished: boolean;
  isExploded: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

function getNumberColour(number: number): string {
  switch (number) {
    case 1:
      return colours.numberOne;
    case 2:
      return colours.numberTwo;
    case 3:
      return colours.numberThree;
    case 4:
      return colours.numberFour;
    default:
      return colours.text;
  }
}

// A cell displays the state supplied by its parent. It does not change the
// board itself; press callbacks let the Practice screen handle game actions.
export function GameCell({
  cell,
  size,
  row,
  column,
  disabled,
  finished,
  isExploded,
  onPress,
  onLongPress,
}: GameCellProps) {
  let content = "";
  let textColour = colours.text;
  let description = "covered";
  const showMine = finished && cell.hasMine && !cell.isFlagged;
  const wrongFlag = finished && cell.isFlagged && !cell.hasMine;

  // Never expose a hidden clue or mine while the player is still playing.
  // At game over the board may show remaining mines for review.
  if (finished && cell.isFlagged) {
    content = "⚑";
    textColour = wrongFlag ? colours.error : colours.success;
    description = wrongFlag ? "incorrect flag" : "correct flag on a mine";
  } else if (cell.isRevealed || showMine) {
    if (cell.hasMine) {
      content = "✹";
      description = isExploded ? "exploded mine" : "mine";
    } else if (cell.adjacentMines > 0) {
      content = cell.adjacentMines.toString();
      textColour = getNumberColour(cell.adjacentMines);
      description = `${cell.adjacentMines} neighbouring mines`;
    } else {
      description = "empty";
    }
  } else if (cell.isFlagged) {
    content = "⚑";
    textColour = colours.accent;
    description = "flagged";
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Row ${row + 1}, column ${column + 1}, ${description}`}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.cell,
        { width: size, height: size, borderRadius: size >= 20 ? 3 : 1 },
        (cell.isRevealed || showMine) && styles.revealed,
        isExploded && styles.exploded,
        pressed && styles.pressed,
      ]}
    >
      <Text
        allowFontScaling={false}
        style={[
          styles.content,
          { color: textColour, fontSize: Math.max(6, Math.floor(size * 0.55)) },
        ]}
      >
        {content}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    backgroundColor: colours.covered,
    justifyContent: "center",
    alignItems: "center",
  },
  revealed: { backgroundColor: colours.revealed },
  exploded: { backgroundColor: colours.destructive },
  pressed: { opacity: 0.8 },
  content: { fontWeight: "700", textAlign: "center", includeFontPadding: false },
});
