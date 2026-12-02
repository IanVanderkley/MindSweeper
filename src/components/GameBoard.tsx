import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { GameCell } from "./GameCell";
import { OptionButton } from "./OptionButton";
import { typography } from "../constants/typography";
import type { GameState } from "../types/game";

interface GameBoardProps {
  game: GameState;
  paused: boolean;
  onCellPress: (row: number, column: number) => void;
  onCellLongPress: (row: number, column: number) => void;
}

export function GameBoard({ game, paused, onCellPress, onCellLongPress }: GameBoardProps) {
  const finished = game.status === "won" || game.status === "lost";
  const [boardWidth, setBoardWidth] = useState(0);
  const [zoom, setZoom] = useState(0);

  // Fit all columns into the actual available width, including the gaps.
  // Zoom changes square size, not the underlying board or game state.
  const gap = 1;
  const maxSize = 44;
  const fitSize = Math.max(1, Math.min(maxSize, Math.floor(
    (boardWidth - (game.columns - 1) * gap) / game.columns,
  )));
  const size = Math.min(maxSize, fitSize + zoom * 6);
  const maxZoom = Math.ceil((maxSize - fitSize) / 6);

  function zoomOut() {
    setZoom((previous) => Math.max(0, Math.min(previous, maxZoom) - 1));
  }

  function zoomIn() {
    setZoom((previous) => Math.min(maxZoom, previous + 1));
  }

  // The surrounding Screen scrolls vertically. Horizontal scrolling here
  // reaches every column when the player zooms in. Fit / Center restores
  // the overview, where the board is centered without a custom pan system.
  return (
    <View
      style={styles.container}
      onLayout={(event) => setBoardWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.controls}>
        <OptionButton title="− Zoom" selected={false} onPress={zoomOut} />
        <OptionButton title="+ Zoom" selected={false} onPress={zoomIn} />
        <OptionButton title="Fit / Center" selected={zoom === 0} onPress={() => setZoom(0)} />
      </View>
      <Text style={typography.caption}>
        {zoom === 0 ? "Full board view · Zoom in for larger squares" : "Swipe sideways or scroll down to see more squares"}
      </Text>
      {boardWidth > 0 ? (
        <ScrollView horizontal nestedScrollEnabled contentContainerStyle={styles.scrollContent}>
          <View style={styles.board}>
            {game.board.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.row}>
                {row.map((cell, columnIndex) => (
                  <GameCell
                    key={columnIndex}
                    cell={cell}
                    size={size}
                    row={rowIndex}
                    column={columnIndex}
                    disabled={finished || paused}
                    finished={finished}
                    isExploded={
                      game.explodedCell?.row === rowIndex &&
                      game.explodedCell?.column === columnIndex
                    }
                    onPress={() => onCellPress(rowIndex, columnIndex)}
                    onLongPress={() => onCellLongPress(rowIndex, columnIndex)}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  controls: { flexDirection: "row", gap: 8 },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  board: { gap: 1 },
  row: { flexDirection: "row", gap: 1 },
});
