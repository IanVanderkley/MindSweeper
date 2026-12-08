import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { BoardLegend } from "../../components/BoardLegend";
import { GameBoard } from "../../components/GameBoard";
import { GameCoaching } from "../../components/GameCoaching";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colours } from "../../constants/colours";
import { typography } from "../../constants/typography";
import { difficulties } from "../../constants/difficulties";
import { loadHistory, type CompletedGame } from "../../lib/game-history";
import {
  formatHistoryDate,
  formatHistoryTime,
} from "../../lib/history-display";
import { countFlags } from "../../lib/minesweeper";

export default function GameDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [record, setRecord] = useState<CompletedGame | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  // Only the ID travels through the route. Read the stored final board rather
  // than passing a large board as a URL parameter or rebuilding a random game.
  useEffect(() => {
    let active = true;

    async function readRecord() {
      setLoading(true);
      setLoadError(false);

      try {
        const history = await loadHistory();

        if (active) {
          setRecord(
            history.recent.find((item) => item.id === id) ?? null,
          );
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void readRecord();

    return () => {
      active = false;
    };
  }, [id, retry]);

  function returnToHistory() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/game-history");
    }
  }

  // GameBoard already disables finished cells. No move handlers or state writes
  // are needed, so this screen cannot change the board, results or active game.
  function ignoreCellPress() {}

  const label = difficulties.find(
    (item) => item.id === record?.game.difficulty,
  )?.label;

  const won = record?.game.status === "won";

  return (
    <Screen title="Game Details" stackScreen>
      {loading ? (
        <ActivityIndicator
          color={colours.text}
          accessibilityLabel="Loading game details"
        />
      ) : loadError ? (
        <Card>
          <Text style={typography.section}>
            Game unavailable
          </Text>

          <Text style={typography.body}>
            Your saved game could not be read. No saved data has been
            changed.
          </Text>

          <PrimaryButton
            title="Retry"
            onPress={() => setRetry((previous) => previous + 1)}
          />
        </Card>
      ) : !record ? (
        <Card>
          <Text style={typography.section}>
            Game not found
          </Text>

          <Text style={typography.body}>
            This game may no longer be in the most recent detailed history.
          </Text>
        </Card>
      ) : (
        <>
          <Card>
            <Text style={typography.section}>
              {label} Practice
            </Text>

            <Text
              style={[
                typography.feature,
                { color: won ? colours.success : colours.error },
              ]}
            >
              {won ? "Victory" : "Defeat"}
            </Text>

            <Text style={typography.caption}>
              {formatHistoryDate(record.completedAt)}
            </Text>

            <Text style={typography.body}>
              Time / moves: {formatHistoryTime(record.elapsedSeconds)} /{" "}
              {record.game.moveCount}
            </Text>

            <Text style={typography.body}>
              Flags placed: {countFlags(record.game)}/{record.game.mines}
            </Text>

            <Text style={typography.caption}>
              Read-only final board. All mines are shown.
            </Text>
          </Card>

          <GameBoard
            key={record.id}
            game={record.game}
            paused
            onCellPress={ignoreCellPress}
            onCellLongPress={ignoreCellPress}
          />

          <BoardLegend />

          <GameCoaching record={record} />
        </>
      )}

      <PrimaryButton
        title="Back to History"
        onPress={returnToHistory}
      />
    </Screen>
  );
}
