import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { OptionButton } from "../../components/OptionButton";
import { PrimaryButton } from "../../components/PrimaryButton";
import { BoardPreview } from "../../components/BoardPreview";
import { colours } from "../../constants/colours";
import { difficulties, type Difficulty } from "../../constants/difficulties";
import { typography } from "../../constants/typography";

type GameMode = "practice" | "ranked";

export default function PlayScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>("practice");
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");

  // Board dimensions are derived from the selected ID instead of being stored
  // in separate state variables that could get out of sync with the selection.
  const selectedDifficulty =
    difficulties.find((item) => item.id === difficulty) ?? difficulties[0];

  function startPractice() {
    // Only the difficulty ID crosses the navigation boundary. The destination
    // can look up the settings itself rather than passing the entire board.
    router.push({ pathname: "/practice", params: { difficulty } });
  }

  return (
    <Screen title="MindSweeper" subtitle="PLAY. LEARN. IMPROVE.">
      <Card>
        <View style={styles.hero}>
          <Image
            source={require("../../../assets/images/mindsweeper-icon.png")}
            style={styles.logo}
            resizeMode="contain"
            accessible={false}
          />
          <View style={styles.heroText}>
            <Text style={typography.feature}>
              {mode === "practice" ? "Practice Mode" : "Ranked Mode"}
            </Text>
            <Text style={typography.caption}>
              {mode === "practice"
                ? "Offline · No account required"
                : "Online · Account required"}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.section}>
        <Text style={typography.section}>Choose your mode</Text>
        <View style={styles.row}>
          <OptionButton
            title="Practice"
            selected={mode === "practice"}
            onPress={() => setMode("practice")}
          />
          <OptionButton
            title="Ranked"
            selected={mode === "ranked"}
            onPress={() => setMode("ranked")}
          />
        </View>
      </View>

      {mode === "practice" ? (
        <>
          <Card>
            <Text style={typography.section}>Ready to play?</Text>
            <BoardPreview />
          </Card>
          <View style={styles.section}>
            <Text style={typography.section}>Difficulty</Text>
            <View style={styles.row}>
              {difficulties.map((item) => (
                <OptionButton
                  key={item.id}
                  title={item.label}
                  selected={difficulty === item.id}
                  onPress={() => setDifficulty(item.id)}
                />
              ))}
            </View>
            <Text style={typography.body}>
              {selectedDifficulty.label} · {selectedDifficulty.rows} × {selectedDifficulty.columns} · {selectedDifficulty.mines} mines
            </Text>
          </View>
          <PrimaryButton title="Start Practice Game" onPress={startPractice} />
          <Text style={typography.caption}>
            Development preview: the game board is not yet interactive.
          </Text>
        </>
      ) : (
        <Card>
          <Ionicons name="trophy-outline" size={28} color={colours.warning} />
          <Text style={typography.section}>Competitive Minesweeper</Text>
          <Text style={typography.body}>Intermediate · 16 × 16 · 40 mines</Text>
          <Text style={typography.body}>
            Ranked is not available in this development build. Practice remains
            available without an account.
          </Text>
          <PrimaryButton title="Return to Practice" onPress={() => setMode("practice")} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 74 },
  logo: { width: 52, height: 52, borderRadius: 8 },
  heroText: { flex: 1, gap: 6 },
  section: { gap: 10 },
  row: { flexDirection: "row", gap: 8 },
});
