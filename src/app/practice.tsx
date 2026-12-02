import { useEffect, useRef, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator, Alert, AppState, BackHandler, Pressable, StyleSheet, Text, View,
} from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { BoardLegend } from "../components/BoardLegend";
import { GameBoard } from "../components/GameBoard";
import { GameResults } from "../components/GameResults";
import { OptionButton } from "../components/OptionButton";
import { PrimaryButton } from "../components/PrimaryButton";
import { difficulties, type Difficulty } from "../constants/difficulties";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { chordCell, countFlags, createGame, revealCell, toggleFlag } from "../lib/minesweeper";
import { usePractice } from "../context/PracticeContext";
import type { SavedGame } from "../lib/saved-game";
import { createGameId } from "../lib/game-history";
import { loadSettings, type GameplaySettings } from "../lib/settings";
import type { Position } from "../types/game";

interface PracticeGameProps {
  difficulty: Difficulty;
  label: string;
  onReturn: () => void;
  initialSavedGame: SavedGame | null;
}

// Format the timer as minutes and seconds, including leading zeroes.
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function PracticeGame({
  difficulty, label, onReturn, initialSavedGame, settings,
}: PracticeGameProps & { settings: GameplaySettings }) {
  const { save, saveError, complete } = usePractice();
  // Initialize only once. Subsequent Context updates must not reset an active board.
  const [game, setGame] = useState(() => initialSavedGame?.game ?? createGame(difficulty));
  const [gameId, setGameId] = useState(() => initialSavedGame?.gameId ?? createGameId());
  const [flagMode, setFlagMode] = useState(initialSavedGame?.flagMode ?? false);
  const [chordSelection, setChordSelection] = useState<Position | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(initialSavedGame?.elapsedSeconds ?? 0);
  const [paused, setPaused] = useState(initialSavedGame !== null);
  const leaving = useRef(false);
  const [busy, setBusy] = useState(false);
  // Reviewing a finished board is only a screen display choice, not a move.
  const [reviewing, setReviewing] = useState(false);
  const finished = game.status === "won" || game.status === "lost";
  const hasProgress = !finished && game.moveCount > 0;
  // Both counters come from the engine, so they cannot drift out of sync.
  const minesRemaining = game.mines - countFlags(game);

  // Save unfinished moves or record the completed board. The provider orders
  // writes and deduplicates completed games by ID.
  useEffect(() => {
    if (leaving.current) return;
    if (finished) {
      void complete({ id: gameId, game, elapsedSeconds, completedAt: new Date().toISOString() });
    } else {
      void save(hasProgress ? { gameId, game, elapsedSeconds, flagMode } : null);
    }
  }, [gameId, game, elapsedSeconds, flagMode, hasProgress, finished, save, complete]);

  // Exit and Play Again retry the completed result before discarding the board.
  function saveCurrentGame() {
    if (finished) {
      return complete({ id: gameId, game, elapsedSeconds, completedAt: new Date().toISOString() });
    }
    return save(hasProgress ? { gameId, game, elapsedSeconds, flagMode } : null);
  }

  // The first reveal changes the status to playing. Flags on a ready board
  // do not start the clock. Clear the interval when paused, finished or
  // unmounted. Resuming starts another interval without resetting elapsed time.
  useEffect(() => {
    if (game.status !== "playing" || paused || busy) return;
    const timer = setInterval(() => {
      if (leaving.current) return;
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [game.status, paused, busy]);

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

  // Wait for the latest snapshot before leaving. If writing fails, keep the
  // player on the current board so they can retry rather than lose progress.
  async function returnToPlay() {
    if (leaving.current) return;
    leaving.current = true;
    setBusy(true);
    if (hasProgress) setPaused(true);
    const success = await saveCurrentGame();
    if (success) {
      onReturn();
    } else {
      leaving.current = false;
      setBusy(false);
      Alert.alert("Could not save game", "Your game is still open. Return to Play again to retry.");
    }
  }

  // Android system back and the visible back controls share the same behavior.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (reviewing) {
        setReviewing(false);
      } else {
        void returnToPlay();
      }
      return true;
    });
    return () => subscription.remove();
  });

  function handleBack() {
    if (reviewing) {
      setReviewing(false);
    } else {
      void returnToPlay();
    }
  }

  function handleCellPress(row: number, column: number) {
    if (finished || paused || leaving.current) return;
    const cell = game.board[row][column];

    // A revealed number can be chorded. Flag Mode changes a tap on a covered
    // cell into a flag action; otherwise a tap reveals a covered cell.
    if (cell.isRevealed) {
      if (settings.chording === "tap") {
        setGame(chordCell(game, row, column));
      } else {
        // Selecting a clue is not a move. The Chord button performs the action.
        setChordSelection(cell.adjacentMines > 0 ? { row, column } : null);
      }
    } else if (flagMode) {
      setGame(toggleFlag(game, row, column));
    } else {
      setGame(revealCell(game, row, column));
    }
  }

  function handleChord() {
    if (finished || paused || leaving.current || !chordSelection) return;
    setGame(chordCell(game, chordSelection.row, chordSelection.column));
    setChordSelection(null);
  }

  function handleCellLongPress(row: number, column: number) {
    if (finished || paused || leaving.current) return;
    if (settings.flagging === "mode") return;
    setGame(toggleFlag(game, row, column));
  }

  // Reset all screen state when a fresh game is created.
  async function playAgain() {
    if (leaving.current) return;
    leaving.current = true;
    setBusy(true);
    setPaused(true);
    const success = finished ? await saveCurrentGame() : await save(null);
    if (success) {
      setGame(createGame(difficulty));
      setGameId(createGameId());
      setFlagMode(false);
      setChordSelection(null);
      setElapsedSeconds(0);
      setPaused(false);
      setReviewing(false);
    } else {
      Alert.alert("Could not start a new game", "Your current game is still open. Please try again.");
    }
    leaving.current = false;
    setBusy(false);
  }

  function restartGame() {
    if (leaving.current) return;
    if (!hasProgress) {
      void playAgain();
      return;
    }
    Alert.alert(
      "Restart Practice?",
      "This will replace your current board with a new game of the same difficulty.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Restart", style: "destructive", onPress: () => void playAgain() },
      ],
    );
  }

  return (
    <Screen
      title={finished ? (reviewing ? "Game Details" : "Game Results") : "Practice Game"}
      subtitle={finished ? undefined : `${label} · ${game.rows} × ${game.columns} · ${game.mines} mines`}
      stackScreen
    >
      {/* Route back controls through the save operation. Disable iOS swipe-back
          so it cannot bypass saving the latest snapshot. */}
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
      {saveError ? (
        <Card>
          <Text style={typography.body}>Could not save your latest progress. Retry before leaving.</Text>
          <PrimaryButton title="Retry Save" onPress={() => {
            if (!leaving.current) void saveCurrentGame();
          }} />
        </Card>
      ) : null}
      {finished && !reviewing ? (
        <GameResults
          game={game}
          label={label}
          duration={formatTime(elapsedSeconds)}
          onPlayAgain={() => void playAgain()}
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
              onPress={() => { if (!leaving.current) setPaused(!paused); }}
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
                  onPress={() => { if (!leaving.current) setFlagMode(!flagMode); }}
                />
              </View>
              <Text style={typography.caption}>
                {settings.flagging === "longPress" ? "Tap reveal · Hold flag" : "Tap reveal · Use Flag Mode to flag"}
                {settings.chording === "tap" ? " · Tap number chord" : " · Select number, then Chord"}
              </Text>
            </>
          ) : null}
          {!finished && !paused && settings.chording === "button" ? (
            <Card>
              <Text style={typography.caption}>
                {chordSelection ? `Selected clue: row ${chordSelection.row + 1}, column ${chordSelection.column + 1}` : "Tap a revealed number to select a clue."}
              </Text>
              {chordSelection ? <PrimaryButton title="Chord Selected Number" onPress={handleChord} /> : null}
            </Card>
          ) : null}
          <GameBoard
            game={game}
            paused={paused || busy}
            onCellPress={handleCellPress}
            onCellLongPress={handleCellLongPress}
          />
          {reviewing ? (
            <BoardLegend />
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
  const { savedGame, loading, loadError } = usePractice();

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

  if (loading || loadError) {
    return (
      <Screen title="Practice Game" stackScreen>
        {loading ? <ActivityIndicator color={colours.text} /> : (
          <PrimaryButton title="Return to Play" onPress={() => router.replace("/")} />
        )}
      </Screen>
    );
  }

  return (
    <PracticeEntry
      key={selected.id}
      difficulty={selected.id}
      label={selected.label}
      initialSavedGame={savedGame}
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

// Capture the entry snapshot once. Finishing a game clears Context but must
// not unmount its results or review screen. Reject mismatched direct routes.
function PracticeEntry(props: PracticeGameProps) {
  const [initialSavedGame] = useState(props.initialSavedGame);
  const [settings, setSettings] = useState<GameplaySettings | null>(null);
  const [settingsError, setSettingsError] = useState(false);
  const [retry, setRetry] = useState(0);

  // Read preferences once when opening a game, including recovered games.
  useEffect(() => {
    let active = true;
    async function readSettings() {
      setSettingsError(false);
      try {
        const value = await loadSettings();
        if (active) setSettings(value);
      } catch {
        if (active) setSettingsError(true);
      }
    }
    void readSettings();
    return () => { active = false; };
  }, [retry]);
  if (initialSavedGame && initialSavedGame.game.difficulty !== props.difficulty) {
    return (
      <Screen title="Saved Practice Game" stackScreen>
        <Card>
          <Text style={typography.body}>Return to Play to resume or replace your saved game.</Text>
        </Card>
        <PrimaryButton title="Return to Play" onPress={props.onReturn} />
      </Screen>
    );
  }
  if (!settings) {
    return (
      <Screen title="Practice Game" stackScreen>
        {settingsError ? (
          <Card>
            <Text style={typography.body}>Gameplay settings could not be loaded.</Text>
            <PrimaryButton title="Retry" onPress={() => setRetry((previous) => previous + 1)} />
            <PrimaryButton title="Return to Play" onPress={props.onReturn} />
          </Card>
        ) : <ActivityIndicator color={colours.text} />}
      </Screen>
    );
  }
  return <PracticeGame {...props} initialSavedGame={initialSavedGame} settings={settings} />;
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
  pausedTitle: { color: colours.warning, fontSize: 16, fontWeight: "700" },
});
