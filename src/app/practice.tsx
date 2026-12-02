import { useEffect, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Alert, AppState, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { GameBoard } from "../components/GameBoard";
import { GameResults } from "../components/GameResults";
import { OptionButton } from "../components/OptionButton";
import { PrimaryButton } from "../components/PrimaryButton";
import { difficulties, type Difficulty } from "../constants/difficulties";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { chordCell, countFlags, createGame, revealCell, toggleFlag } from "../lib/minesweeper";

interface PracticeGameProps {
  difficulty: Difficulty;
  label: string;
  onReturn: () => void;
}

// Format the timer as minutes and seconds, including leading zeroes.
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

// Reuse the same confirmation for the screen button and Android system back.
// Until local storage is implemented, leaving a game discards its progress.
function confirmReturn(hasProgress: boolean, onReturn: () => void) {
  if (!hasProgress) {
    onReturn();
    return;
  }
  Alert.alert(
    "Leave Practice?",
    "Your unfinished game will be lost. Return to Play?",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Leave Game", style: "destructive", onPress: onReturn },
    ],
  );
}

function PracticeGame({ difficulty, label, onReturn }: PracticeGameProps) {
  // Keep one copy of the game in the screen. The board and its cells receive
  // their data through props, so they always display the same game state.
  const [game, setGame] = useState(() => createGame(difficulty));
  const [flagMode, setFlagMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  // Reviewing a finished board is only a screen display choice, not a move.
  const [reviewing, setReviewing] = useState(false);
  const finished = game.status === "won" || game.status === "lost";
  const hasProgress = !finished && game.moveCount > 0;
  // Both counters come from the engine, so they cannot drift out of sync.
  const minesRemaining = game.mines - countFlags(game);

  // The first reveal changes the status to playing. Flags on a ready board
  // do not start the clock. Clear the interval when paused, finished or
  // unmounted. Resuming starts another interval without resetting elapsed time.
  useEffect(() => {
    if (game.status !== "playing" || paused) return;
    const timer = setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [game.status, paused]);

  // Practice remains paused after returning to the app. The player must
  // explicitly resume, so the clock does not run while they are away.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active" && hasProgress) {
        setPaused(true);
      }
    });
    return () => subscription.remove();
  }, [hasProgress]);

  // The hardware back button must use the same confirmation as our own
  // navigation controls. Returning true prevents the default back action.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (reviewing) {
        setReviewing(false);
      } else {
        confirmReturn(hasProgress, onReturn);
      }
      return true;
    });
    return () => subscription.remove();
  }, [hasProgress, onReturn, reviewing]);

  function returnToPlay() {
    confirmReturn(hasProgress, onReturn);
  }

  function handleBack() {
    if (reviewing) {
      setReviewing(false);
    } else {
      returnToPlay();
    }
  }

  function handleCellPress(row: number, column: number) {
    if (finished || paused) return;
    const cell = game.board[row][column];

    // A revealed number can be chorded. Flag Mode changes a tap on a covered
    // cell into a flag action; otherwise a tap reveals a covered cell.
    if (cell.isRevealed) {
      setGame(chordCell(game, row, column));
    } else if (flagMode) {
      setGame(toggleFlag(game, row, column));
    } else {
      setGame(revealCell(game, row, column));
    }
  }

  function handleCellLongPress(row: number, column: number) {
    if (finished || paused) return;
    setGame(toggleFlag(game, row, column));
  }

  // Reset all screen state when a fresh game is created.
  function playAgain() {
    setGame(createGame(difficulty));
    setFlagMode(false);
    setElapsedSeconds(0);
    setPaused(false);
    setReviewing(false);
  }

  function restartGame() {
    if (!hasProgress) {
      playAgain();
      return;
    }
    Alert.alert(
      "Restart Practice?",
      "This will replace your current board with a new game of the same difficulty.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Restart", style: "destructive", onPress: playAgain },
      ],
    );
  }

  return (
    <Screen
      title={finished ? (reviewing ? "Game Details" : "Game Results") : "Practice Game"}
      subtitle={finished ? undefined : `${label} · ${game.rows} × ${game.columns} · ${game.mines} mines`}
      stackScreen
    >
      {/* Route all visible back controls through the confirmation. Disable
          the iOS swipe-back gesture so it cannot bypass that confirmation. */}
      <Stack.Screen
        options={{
          title: finished ? (reviewing ? "Review" : "Results") : "Practice",
          headerBackVisible: false,
          gestureEnabled: false,
          headerLeft: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={reviewing ? "Back to Results" : "Return to Play"}
              onPress={handleBack}
              hitSlop={10}
            >
              <Ionicons name="arrow-back" size={24} color={colours.text} />
            </Pressable>
          ),
        }}
      />
      {finished && !reviewing ? (
        <GameResults
          game={game}
          label={label}
          duration={formatTime(elapsedSeconds)}
          onPlayAgain={playAgain}
          onReview={() => setReviewing(true)}
        />
      ) : (
        <>
          {reviewing ? (
            <Card>
              <Text style={typography.section}>{label} Practice · {game.status === "won" ? "Victory" : "Defeat"}</Text>
              <Text style={typography.body}>Time / moves: {formatTime(elapsedSeconds)} / {game.moveCount}</Text>
              <Text style={typography.body}>Flags placed: {countFlags(game)}/{game.mines}</Text>
              <Text style={typography.caption}>Read-only final board. All mines are shown, including correctly flagged mines.</Text>
            </Card>
          ) : (
            <View style={styles.counters}>
              <View style={styles.counter}>
                <Text style={styles.counterValue}>{minesRemaining}</Text>
                <Text style={styles.counterLabel}>Mines left</Text>
              </View>
              <View style={styles.counter}>
                <Text style={styles.counterValue}>{formatTime(elapsedSeconds)}</Text>
                <Text style={styles.counterLabel}>{paused ? "Time paused" : "Elapsed time"}</Text>
              </View>
              <View style={styles.counter}>
                <Text style={styles.counterValue}>{game.moveCount}</Text>
                <Text style={styles.counterLabel}>Moves</Text>
              </View>
            </View>
          )}
          {!finished ? (
            <PrimaryButton
              title={paused ? "Resume Game" : "Pause Game"}
              onPress={() => setPaused(!paused)}
            />
          ) : null}
          {!finished && paused ? (
            <Card>
              <Text style={styles.pausedTitle}>PAUSED</Text>
              <Text style={typography.body}>
                Board stays visible. While paused, board taps do not make moves.
              </Text>
            </Card>
          ) : null}
          {!finished && !paused ? (
            <>
              <View style={styles.controls}>
                <OptionButton
                  title={flagMode ? "Flag Mode: On" : "Flag Mode: Off"}
                  selected={flagMode}
                  onPress={() => setFlagMode(!flagMode)}
                />
              </View>
              <Text style={typography.caption}>
                Tap reveal · Hold flag · Tap number chord
              </Text>
            </>
          ) : null}
          <GameBoard
            game={game}
            paused={paused}
            onCellPress={handleCellPress}
            onCellLongPress={handleCellLongPress}
          />
          {reviewing ? (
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
          ) : null}
          {!finished ? (
            <View style={styles.controls}>
              <OptionButton title="Restart Game" selected={false} onPress={restartGame} />
            </View>
          ) : null}
        </>
      )}
      <PrimaryButton
        title={reviewing ? "Back to Results" : "Return to Play"}
        onPress={handleBack}
      />
    </Screen>
  );
}

export default function PracticeScreen() {
  const router = useRouter();
  const { difficulty } = useLocalSearchParams<{ difficulty?: string }>();

  // Validate the route before creating a game. A separate game component
  // avoids calling hooks conditionally and resets state if difficulty changes.
  const selected = difficulties.find((item) => item.id === difficulty);

  if (!selected) {
    return (
      <Screen title="Practice Game" stackScreen>
        <Card>
          <Text style={typography.section}>Invalid difficulty</Text>
          <Text style={typography.body}>Return to Play and select a supported difficulty.</Text>
        </Card>
        <PrimaryButton title="Return to Play" onPress={() => router.replace("/")} />
      </Screen>
    );
  }

  return (
    <PracticeGame
      key={selected.id}
      difficulty={selected.id}
      label={selected.label}
      onReturn={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/");
        }
      }}
    />
  );
}

const styles = StyleSheet.create({
  controls: { flexDirection: "row" },
  counters: { flexDirection: "row", gap: 8 },
  counter: {
    flex: 1,
    backgroundColor: colours.card,
    borderColor: colours.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: "center",
    gap: 4,
  },
  counterValue: { color: colours.text, fontSize: 20, fontWeight: "700" },
  counterLabel: { color: colours.secondaryText, fontSize: 11, textAlign: "center" },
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
  pausedTitle: { color: colours.warning, fontSize: 16, fontWeight: "700" },
});
