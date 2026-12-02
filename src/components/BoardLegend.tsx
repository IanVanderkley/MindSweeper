import { StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";

// Reuse the same legend in immediate results and historical board reviews.
export function BoardLegend() {
  return (
    <Card>
      <Text style={typography.section}>Board Legend</Text>
      {/* Match the symbols and colours used by GameCell so players
          can understand the final board without guessing. */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <Text style={[styles.legendSymbol, { color: colours.success }]}>⚑</Text>
          <Text style={typography.caption}>Correct flag</Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={[styles.legendSymbol, { color: colours.error }]}>⚑</Text>
          <Text style={typography.caption}>Incorrect flag</Text>
        </View>
      </View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <Text style={[styles.legendSymbol, { backgroundColor: colours.revealed }]}>✹</Text>
          <Text style={typography.caption}>Mine</Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={[styles.legendSymbol, { backgroundColor: colours.destructive }]}>✹</Text>
          <Text style={typography.caption}>Exploded mine</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  legendRow: { flexDirection: "row", gap: 8 },
  legendItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6 },
  legendSymbol: {
    width: 26,
    height: 26,
    borderRadius: 3,
    backgroundColor: colours.covered,
    color: colours.text,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    textAlignVertical: "center",
  },
});
