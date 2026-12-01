import { StyleSheet, Text, View } from "react-native";
import { colours } from "../constants/colours";

// Static decorative preview based on play.svg, not a game board or saved game.
// null is a covered tile; 0 is a revealed empty tile; 1 is a visible clue.
const preview = [
  [null, null, 1, 0, 0, 0, 0, 1, null],
  [1, 1, 1, 0, 1, 1, 0, 1, null],
  [0, 0, 0, 0, 1, null, null, null, null],
  [0, 0, 0, 0, 1, null, null, null, null],
  [1, 1, 0, 1, 1, null, null, null, null],
];

export function BoardPreview() {
  // Nested map calls turn rows and cells into native Views. Flexbox and the
  // fixed tile height and flexible row widths keep the preview compact.
  return (
    <View
      style={styles.board}
      accessible
      accessibilityLabel="Illustration of a Minesweeper board"
    >
      {preview.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((cell, columnIndex) => (
            <View
              key={columnIndex}
              style={[styles.tile, cell !== null && styles.revealed]}
            >
              {cell === 1 ? <Text style={styles.number}>1</Text> : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { width: "100%", maxWidth: 290, alignSelf: "center", gap: 3 },
  row: { flexDirection: "row", gap: 3 },
  tile: {
    flex: 1,
    height: 28,
    borderRadius: 3,
    backgroundColor: colours.covered,
    alignItems: "center",
    justifyContent: "center",
  },
  revealed: { backgroundColor: colours.revealed },
  number: { color: colours.numberOne, fontSize: 13, fontWeight: "700" },
});
