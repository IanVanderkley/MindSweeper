import { StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { PrimaryButton } from "./PrimaryButton";
import { OptionButton } from "./OptionButton";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { countFlags } from "../lib/minesweeper";
import type { GameState } from "../types/game";

interface GameResultsProps {
  game: GameState;
  label: string;
  duration: string;
  onPlayAgain: () => void;
  onReview: () => void;
}

// Results are read directly from the finished game. We do not create a second
// copy of the board or change the recorded move and flag counts for display.
export function GameResults({
  game,
  label,
  duration,
  onPlayAgain,
  onReview,
}: GameResultsProps) {
  const won = game.status === "won";
  const flags = countFlags(game);

  return (
    <>
      <Card>
        <Text style={[styles.result, won ? styles.win : styles.loss]}>
          {won ? "VICTORY" : "GAME OVER"}
        </Text>
        <Text style={styles.description}>
          {label} Practice · {game.rows} × {game.columns}
        </Text>
        <Text style={typography.body}>
          {won ? "You revealed every safe square." : "You revealed a mine. Review the board to see what happened."}
        </Text>
      </Card>
      <Card>
        <Text style={typography.section}>Game Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={typography.body}>Duration</Text>
          <Text style={styles.value}>{duration}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={typography.body}>Moves</Text>
          <Text style={styles.value}>{game.moveCount}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={typography.body}>Flags placed</Text>
          <Text style={styles.value}>{flags}/{game.mines}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={typography.body}>Difficulty</Text>
          <Text style={styles.value}>{label}</Text>
        </View>
      </Card>
      <PrimaryButton title="Play Again" onPress={onPlayAgain} />
      <View style={styles.actions}>
        <OptionButton title="Review Final Board" selected={false} onPress={onReview} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  result: { fontSize: 28, fontWeight: "700", textAlign: "center" },
  win: { color: colours.success },
  loss: { color: colours.error },
  description: { color: colours.text, fontSize: 15, fontWeight: "600", textAlign: "center" },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  value: { color: colours.text, fontSize: 14, fontWeight: "700" },
  actions: { flexDirection: "row" },
});
