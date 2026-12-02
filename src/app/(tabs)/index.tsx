import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Image, StyleSheet, Text, View } from "react-native";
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
import { usePractice } from "../../context/PracticeContext";

type GameMode = "practice" | "ranked";

export default function PlayScreen() {
  const router = useRouter();
  const { savedGame, loading, loadError, reload, save } = usePractice();
  const opening = useRef(false);
  const [mode, setMode] = useState<GameMode>("practice");
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");

  // Board dimensions are derived from the selected ID instead of being stored
  // in separate state variables that could get out of sync with the selection.
  const selectedDifficulty =
    difficulties.find((item) => item.id === difficulty) ?? difficulties[0];

  async function openPractice(selected: Difficulty, replaceSaved: boolean) {
    if (opening.current || loading || loadError) return;
    opening.current = true;
    try {
      if (replaceSaved && !(await save(null))) {
        Alert.alert("Could not replace game", "Your saved game has not been replaced. Please try again.");
        return;
      }
      router.push({ pathname: "/practice", params: { difficulty: selected } });
    } finally {
      opening.current = false;
    }
  }

  function startPractice() {
    if (savedGame) {
      Alert.alert(
        "Replace Saved Game?",
        "Starting a new Practice game will discard your unfinished game.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Replace", style: "destructive", onPress: () => void openPractice(difficulty, true) },
        ],
      );
    } else {
      void openPractice(difficulty, false);
    }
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
          {loading ? (
            <ActivityIndicator color={colours.text} />
          ) : loadError ? (
            <Card>
              <Text style={typography.body}>Saved game could not be read. Your data has not been replaced.</Text>
              <PrimaryButton title="Retry" onPress={() => void reload()} />
              <OptionButton title="Discard Unreadable Save" selected={false} onPress={() => {
                Alert.alert("Discard Saved Game?", "This permanently removes the unfinished game.", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Discard", style: "destructive", onPress: async () => {
                    if (await save(null)) await reload();
                    else Alert.alert("Could not discard game", "Please try again.");
                  } },
                ]);
              }} />
            </Card>
          ) : (
            <>
              {savedGame ? (
                <Card>
                  <Text style={typography.section}>Unfinished Practice Game</Text>
                  <Text style={typography.body}>
                    {difficulties.find((item) => item.id === savedGame.game.difficulty)?.label} · {savedGame.game.moveCount} moves
                  </Text>
                  <PrimaryButton title="Resume Game" onPress={() => void openPractice(savedGame.game.difficulty, false)} />
                </Card>
              ) : null}
              <PrimaryButton title="Start Practice Game" onPress={startPractice} />
            </>
          )}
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
