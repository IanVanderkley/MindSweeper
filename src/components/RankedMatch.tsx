import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  BackHandler,
  Text,
} from "react-native";
import { Stack } from "expo-router";
import { Card } from "./Card";
import { GameBoard } from "./GameBoard";
import { BoardLegend } from "./BoardLegend";
import { OptionButton } from "./OptionButton";
import { PrimaryButton } from "./PrimaryButton";
import { RankedProgress } from "./RankedProgress";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import {
  chordCell,
  countFlags,
  createGame,
  revealCell,
  toggleFlag,
} from "../lib/minesweeper";
import {
  getRankedSummary,
  settleRankedMatch,
  type RankedOutcome,
  type RankedReceipt,
  type RankedSummary,
} from "../lib/ranked";
import { getRankProgress, rankedRules } from "../lib/ranked-rules";
import type { GameplaySettings } from "../lib/settings";
import type { GameState, Position } from "../types/game";

interface RankedMatchProps {
  matchId: string;
  settings: GameplaySettings;
  before: RankedSummary;
  onReturn: () => void;
}

function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

// The board uses the same local engine as Practice. Only the database can
// settle a Ranked match, and its receipt is the source of the displayed RP.
export function RankedMatch({
  matchId,
  settings,
  before,
  onReturn,
}: RankedMatchProps) {
  const [game, setGame] = useState(() =>
    createGame(rankedRules.difficulty),
  );
  // Keep the latest board available between renders so rapid presses
  // use the result of the previous move rather than an older state.
  const latestGame = useRef(game);
  const [flagMode, setFlagMode] = useState(false);
  const [selection, setSelection] = useState<Position | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inactive, setInactive] = useState(false);
  const [busy, setBusy] = useState(false);
  // Guard asynchronous operations immediately, before busy state rerenders.
  const operation = useRef(false);
  const [outcome, setOutcome] = useState<RankedOutcome | null>(null);
  // Lock gameplay as soon as an outcome is known, even before settlement.
  const finalOutcome = useRef<RankedOutcome | null>(null);
  const [receipt, setReceipt] = useState<RankedReceipt | null>(null);
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);

  // Start the clock only after the first reveal. Clean up the interval
  // when gameplay pauses, a result is submitted or the component unmounts.
  useEffect(() => {
    if (paused || busy || outcome || game.status !== "playing") return;

    const timer = setInterval(
      () => setElapsed((seconds) => seconds + 1),
      1000,
    );

    return () => clearInterval(timer);
  }, [paused, busy, outcome, game.status]);

  // Request a pause when the app leaves the foreground. The paused
  // state hides the board and stops the gameplay timer.
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") setPaused(true);
    });

    return () => listener.remove();
  }, []);

  // Send the local outcome to the backend and retain its settlement receipt.
  // If saving fails, keep the outcome available for a retry.
  async function submit(result: RankedOutcome) {
    if (operation.current || receipt) return;

    operation.current = true;
    finalOutcome.current = result;

    setOutcome(result);
    setBusy(true);
    setError("");

    try {
      setReceipt(await settleRankedMatch(matchId, result));
    } catch {
      setError(
        "The result could not be saved. Reconnect and retry before leaving.",
      );
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  // Recheck the connection and active match ID before resuming the local board.
  // If the backend no longer recognizes this match, return to the lobby instead.
  async function resume() {
    if (operation.current || finalOutcome.current || inactive) return;

    operation.current = true;
    setBusy(true);
    setError("");

    try {
      const summary = await getRankedSummary();

      if (summary.active_match_id !== matchId) {
        setInactive(true);
        setError(
          "This match is no longer active. Return to the lobby to refresh your progress.",
        );
        return;
      }

      setPaused(false);
    } catch {
      setError("Ranked requires a connection to resume. Please try again.");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  // Only leave normally once the result is saved or the match is inactive.
  // Otherwise require a result retry or explicit confirmation of forfeiture.
  function requestLeave() {
    if (operation.current) return;

    if (receipt || inactive) {
      onReturn();
      return;
    }

    if (finalOutcome.current) {
      Alert.alert(
        "Result not saved",
        "Retry saving the result before leaving this screen.",
      );
      return;
    }

    setPaused(true);

    Alert.alert(
      "Forfeit Ranked match?",
      "This counts as a loss and cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Forfeit",
          style: "destructive",
          onPress: () => void submit("forfeit"),
        },
      ],
    );
  }

  // Route Android hardware back through the same leave confirmation.
  // Refresh the listener each render to use the current match state.
  useEffect(() => {
    const listener = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        requestLeave();
        return true;
      },
    );

    return () => listener.remove();
  });

  // Update the ref immediately and the React state for rendering.
  // Submit a completed game instead of allowing further moves.
  function makeMove(next: GameState) {
    latestGame.current = next;
    setGame(next);

    if (next.status === "won" || next.status === "lost") {
      void submit(next.status);
    }
  }

  // Apply the selected gameplay controls using the shared Minesweeper engine.
  // Selecting a number for button-based chording does not change the board.
  function handlePress(row: number, column: number) {
    if (paused || operation.current || finalOutcome.current) return;

    const current = latestGame.current;
    const cell = current.board[row][column];

    if (cell.isRevealed) {
      if (settings.chording === "tap") {
        makeMove(chordCell(current, row, column));
      } else {
        setSelection(
          cell.adjacentMines > 0 ? { row, column } : null,
        );
      }
    } else if (flagMode) {
      makeMove(toggleFlag(current, row, column));
    } else {
      makeMove(revealCell(current, row, column));
    }
  }

  function handleLongPress(row: number, column: number) {
    if (
      paused ||
      operation.current ||
      finalOutcome.current ||
      settings.flagging !== "longPress"
    ) {
      return;
    }

    makeMove(toggleFlag(latestGame.current, row, column));
  }

  function handleChord() {
    if (
      !selection ||
      paused ||
      operation.current ||
      finalOutcome.current
    ) {
      return;
    }

    makeMove(
      chordCell(latestGame.current, selection.row, selection.column),
    );

    setSelection(null);
  }

  // Prefer the recorded backend outcome once a receipt is available.
  const confirmedOutcome = receipt?.outcome ?? outcome;

  // Derive both ranks from backend RP and protected floors, so the
  // results reflect demotion protection and the first revealed rank.
  const previousRank =
    before.rp === null
      ? null
      : getRankProgress(before.rp, before.protected_floor).rank;

  const currentRank =
    receipt?.rp == null
      ? null
      : getRankProgress(receipt.rp, receipt.protected_floor).rank;

  const firstRank = before.rp === null && currentRank !== null;

  const rankChanged =
    previousRank !== null &&
    currentRank !== null &&
    previousRank.label !== currentRank.label;

  // Only completed boards are eligible for review; forfeits leave
  // unfinished boards hidden.
  const finishedBoard =
    game.status === "won" || game.status === "lost";

  return (
    <>
      <Stack.Screen
        options={{
          title: "Ranked",
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />

      {outcome ? (
        <Card>
          <Text
            style={[
              typography.feature,
              {
                color:
                  confirmedOutcome === "won"
                    ? colours.success
                    : colours.error,
              },
            ]}
          >
            {confirmedOutcome === "won"
              ? "VICTORY"
              : confirmedOutcome === "lost"
                ? "GAME OVER"
                : "MATCH FORFEITED"}
          </Text>

          <Text style={typography.body}>
            Time: {formatTime(elapsed)} · Moves: {game.moveCount}
          </Text>

          {busy ? (
            <ActivityIndicator color={colours.text} />
          ) : null}

          {receipt ? (
            <>
              {firstRank && (
                <Text
                  style={[
                    typography.section,
                    { color: colours.success },
                  ]}
                >
                  Placements complete — first rank revealed!
                </Text>
              )}

              {rankChanged && (
                <Text style={typography.section}>
                  {previousRank.label} → {currentRank.label}
                </Text>
              )}

              <RankedProgress
                placements={receipt.placements}
                rp={receipt.rp}
                protectedFloor={receipt.protected_floor}
              />

              {receipt.delta !== null && (
                <Text
                  style={[
                    typography.section,
                    {
                      color:
                        receipt.delta > 0
                          ? colours.success
                          : receipt.delta < 0
                            ? colours.error
                            : colours.secondaryText,
                    },
                  ]}
                >
                  {receipt.delta > 0 ? "+" : ""}
                  {receipt.delta} RP this match
                </Text>
              )}

              <Text style={typography.caption}>
                Result saved to your account.
              </Text>

              {finishedBoard && (
                <PrimaryButton
                  title={review ? "Hide Final Board" : "Review Final Board"}
                  onPress={() => setReview((value) => !value)}
                />
              )}

              <PrimaryButton
                title="Return to Ranked Lobby"
                onPress={onReturn}
              />
            </>
          ) : !busy ? (
            <PrimaryButton
              title="Retry Result"
              onPress={() => void submit(outcome)}
            />
          ) : null}

          {error ? (
            <Text style={[typography.body, { color: colours.error }]}>
              {error}
            </Text>
          ) : null}
        </Card>
      ) : (
        <>
          <Card>
            <Text style={typography.section}>
              Intermediate · 16 × 16 · 40 mines
            </Text>

            <Text style={typography.body}>
              Mines left: {game.mines - countFlags(game)} · Time:{" "}
              {formatTime(elapsed)} · Moves: {game.moveCount}
            </Text>

            {paused ? (
              <>
                <Text style={typography.section}>
                  Match paused — board hidden
                </Text>

                {inactive ? (
                  <PrimaryButton
                    title="Return to Ranked Lobby"
                    onPress={onReturn}
                  />
                ) : (
                  <PrimaryButton
                    title="Resume Match"
                    disabled={busy}
                    onPress={() => void resume()}
                  />
                )}
              </>
            ) : (
              <PrimaryButton
                title="Pause Match"
                disabled={busy}
                onPress={() => setPaused(true)}
              />
            )}

            {error ? (
              <Text style={[typography.body, { color: colours.error }]}>
                {error}
              </Text>
            ) : null}
          </Card>

          {!paused && (
            <>
              <OptionButton
                title={flagMode ? "Flag Mode: On" : "Flag Mode: Off"}
                selected={flagMode}
                onPress={() => setFlagMode((value) => !value)}
              />

              <Text style={typography.caption}>
                {settings.flagging === "longPress"
                  ? "Tap reveal · Hold flag"
                  : "Tap reveal · Use Flag Mode to flag"}
                {settings.chording === "tap"
                  ? " · Tap number chord"
                  : " · Select number, then Chord"}
              </Text>

              {settings.chording === "button" && (
                <PrimaryButton
                  title="Chord Selected Number"
                  disabled={!selection || busy}
                  onPress={handleChord}
                />
              )}

              <GameBoard
                game={game}
                paused={busy}
                onCellPress={handlePress}
                onCellLongPress={handleLongPress}
              />
            </>
          )}

          {!inactive && (
            <PrimaryButton
              title="Forfeit Match"
              disabled={busy}
              onPress={requestLeave}
            />
          )}

          <Text style={typography.caption}>
            Keep the app open to retain this board. If the app is closed,
            the unfinished match must be forfeited before starting another.
          </Text>
        </>
      )}

      {review && receipt && finishedBoard && (
        <>
          <GameBoard
            game={game}
            paused
            onCellPress={() => {}}
            onCellLongPress={() => {}}
          />
          <BoardLegend />
        </>
      )}
    </>
  );
}
