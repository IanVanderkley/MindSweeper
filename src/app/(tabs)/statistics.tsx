import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { OptionButton } from "../../components/OptionButton";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colours } from "../../constants/colours";
import { difficulties, type Difficulty } from "../../constants/difficulties";
import { typography } from "../../constants/typography";
import {
  getAverageWinningSeconds,
  getTotals,
  getWinRate,
  loadHistory,
  type PracticeHistory,
} from "../../lib/game-history";

type DifficultyFilter = "all" | Difficulty;
type StatisticsMode = "practice" | "ranked";

// A zero-second win is valid. Only null represents the absence of a win.
function formatTime(seconds: number | null): string {
  if (seconds === null) return "—";

  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60);

  return `${String(minutes).padStart(2, "0")}:${String(rounded % 60).padStart(2, "0")}`;
}

interface StatisticProps {
  label: string;
  value: string;
}

function Statistic({ label, value }: StatisticProps) {
  return (
    <View style={styles.statistic}>
      <Text style={typography.feature}>{value}</Text>
      <Text style={typography.caption}>{label}</Text>
    </View>
  );
}

export default function StatisticsScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<StatisticsMode>("practice");
  const [filter, setFilter] = useState<DifficultyFilter>("all");
  const [history, setHistory] = useState<PracticeHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  // Tabs can remain mounted when the player navigates away. Reload on focus
  // so results from the latest Practice game appear without restarting the app.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function refreshHistory() {
        setLoading(true);
        setLoadError(false);

        try {
          const saved = await loadHistory();

          if (active) setHistory(saved);
        } catch {
          // A read failure is not the same as a player with no completed games.
          if (active) setLoadError(true);
        } finally {
          if (active) setLoading(false);
        }
      }

      void refreshHistory();

      return () => {
        active = false;
      };
    }, [retry]),
  );

  // Derive the displayed figures from lifetime totals, not the last 100 boards.
  // Changing a filter does not modify storage or recalculate from recent history.
  const totals = history
    ? getTotals(history, filter === "all" ? undefined : filter)
    : null;

  const visibleDifficulties = difficulties.filter(
    (item) => filter === "all" || item.id === filter,
  );

  return (
    <Screen
      title="Statistics"
      subtitle="Your Minesweeper progress"
    >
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

      {mode === "ranked" ? (
        <Card>
          <Text style={typography.section}>
            Ranked Statistics
          </Text>

          <Text style={typography.body}>
            Ranked statistics are not available yet. Your local Practice
            results remain available.
          </Text>

          <PrimaryButton
            title="Return to Practice"
            onPress={() => setMode("practice")}
          />
        </Card>
      ) : (
        <>
          <Text style={typography.section}>
            Lifetime Practice
          </Text>

          <View style={styles.row}>
            <OptionButton
              title="All"
              selected={filter === "all"}
              onPress={() => setFilter("all")}
            />

            {difficulties.map((item) => (
              <OptionButton
                key={item.id}
                title={item.label}
                selected={filter === item.id}
                onPress={() => setFilter(item.id)}
              />
            ))}
          </View>

          {loading ? (
            <ActivityIndicator
              color={colours.text}
              accessibilityLabel="Loading Practice statistics"
            />
          ) : loadError || !history || !totals ? (
            <Card>
              <Text style={typography.section}>
                Statistics unavailable
              </Text>

              <Text style={typography.body}>
                Your saved results could not be read. No saved data has
                been changed.
              </Text>

              <PrimaryButton
                title="Retry"
                onPress={() => setRetry((previous) => previous + 1)}
              />
            </Card>
          ) : (
            <>
              <View style={styles.row}>
                <Statistic
                  label="Games played"
                  value={String(totals.games)}
                />

                <Statistic
                  label="Victories"
                  value={String(totals.wins)}
                />
              </View>

              <View style={styles.row}>
                <Statistic
                  label="Defeats"
                  value={String(totals.losses)}
                />

                <Statistic
                  label="Win rate"
                  value={`${getWinRate(totals).toFixed(1)}%`}
                />
              </View>

              {totals.games === 0 ? (
                <Card>
                  <Text style={typography.section}>
                    No completed games yet
                  </Text>

                  <Text style={typography.body}>
                    Finish a Practice game to start building your
                    statistics for this selection.
                  </Text>
                </Card>
              ) : null}

              <Card>
                <Text style={typography.section}>
                  Winning Times
                </Text>

                <View style={styles.timeRow}>
                  <Text
                    style={[
                      typography.caption,
                      styles.difficultyLabel,
                    ]}
                  >
                    Difficulty
                  </Text>

                  <Text
                    style={[
                      typography.caption,
                      styles.timeColumn,
                    ]}
                  >
                    Best
                  </Text>

                  <Text
                    style={[
                      typography.caption,
                      styles.timeColumn,
                    ]}
                  >
                    Average
                  </Text>
                </View>

                {visibleDifficulties.map((item) => {
                  const difficultyTotals = getTotals(history, item.id);

                  return (
                    <View key={item.id} style={styles.timeRow}>
                      <Text
                        style={[
                          typography.body,
                          styles.difficultyLabel,
                        ]}
                      >
                        {item.label}
                      </Text>

                      <Text
                        style={[
                          styles.timeValue,
                          styles.timeColumn,
                        ]}
                      >
                        {formatTime(difficultyTotals.bestWinningSeconds)}
                      </Text>

                      <Text
                        style={[
                          styles.timeValue,
                          styles.timeColumn,
                        ]}
                      >
                        {formatTime(
                          getAverageWinningSeconds(difficultyTotals),
                        )}
                      </Text>
                    </View>
                  );
                })}

                <Text style={typography.caption}>
                  Only victories contribute to winning times.
                </Text>
              </Card>

              <PrimaryButton
                title="View Game History"
                onPress={() =>
                  router.push({
                    pathname: "/game-history",
                    params: { difficulty: filter },
                  })
                }
              />

              <Text style={typography.caption}>
                Lifetime statistics include all completed Practice games
                stored on this device. Unfinished and abandoned games
                are excluded.
              </Text>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  statistic: {
    flex: 1,
    backgroundColor: colours.card,
    borderColor: colours.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  difficultyLabel: {
    flex: 2,
  },
  timeColumn: {
    flex: 1,
    textAlign: "right",
  },
  timeValue: {
    color: colours.text,
    fontSize: 14,
    fontWeight: "700",
  },
});
