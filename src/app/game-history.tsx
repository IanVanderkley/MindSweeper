import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/Card";
import { OptionButton } from "../components/OptionButton";
import { PrimaryButton } from "../components/PrimaryButton";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { difficulties, type Difficulty } from "../constants/difficulties";
import { HISTORY_LIMIT, loadHistory, type PracticeHistory, type CompletedGame } from "../lib/game-history";
import { formatHistoryDate, formatHistoryTime } from "../lib/history-display";

type DifficultyFilter = "all" | Difficulty;

export default function GameHistoryScreen() {
  const router = useRouter();
  const { difficulty } = useLocalSearchParams<{ difficulty?: string }>();
  const [filter, setFilter] = useState<DifficultyFilter>(
    () => difficulties.find((item) => item.id === difficulty)?.id ?? "all",
  );
  const [history, setHistory] = useState<PracticeHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  // Load the recent records once on entry (or retry). This stack is read-only:
  // no game can be completed while the player is browsing its records.
  useEffect(() => {
    let active = true;
    async function readHistory() {
      setLoading(true);
      setLoadError(false);
      try {
        const saved = await loadHistory();
        if (active) setHistory(saved);
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void readHistory();
    return () => { active = false; };
  }, [retry]);

  // The storage service already retains the newest records in order. Filtering
  // a copy of that list does not change the stored records or lifetime totals.
  const records = history?.recent.filter((item) =>
    filter === "all" || item.game.difficulty === filter,
  ) ?? [];

  // Keep each row independent of the list header and footer. FlatList renders
  // only the visible portion of a long history instead of mounting every row.
  function renderRecord({ item: record }: { item: CompletedGame }) {
    const won = record.game.status === "won";
    const label = difficulties.find((item) => item.id === record.game.difficulty)?.label;
    const outcome = won ? "Victory" : "Defeat";
    const time = formatHistoryTime(record.elapsedSeconds);
    const date = formatHistoryDate(record.completedAt);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${outcome}, ${label}, ${time}, ${date}. View game details`}
        onPress={() => router.push({ pathname: "/game-details/[id]", params: { id: record.id } })}
        style={({ pressed }) => [styles.record, pressed && styles.pressed]}
      >
        <View style={styles.recordText}>
          <Text style={[typography.section, { color: won ? colours.success : colours.error }]}>{outcome}</Text>
          <Text style={typography.body}>{label} · {time}</Text>
          <Text style={typography.caption}>{date}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colours.secondaryText} />
      </Pressable>
    );
  }

  const ready = !loading && !loadError && history !== null;

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      {/* FlatList is the only vertical scrolling container on this screen. */}
      <FlatList
        data={ready ? records : []}
        keyExtractor={(item) => item.id}
        renderItem={renderRecord}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.heading}>
              <Text accessibilityRole="header" style={typography.title}>Game History</Text>
              <Text style={typography.caption}>Practice · Most recent first</Text>
            </View>
            <View style={styles.row}>
              <OptionButton title="All" selected={filter === "all"} onPress={() => setFilter("all")} />
              {difficulties.map((item) => (
                <OptionButton
                  key={item.id}
                  title={item.label}
                  selected={filter === item.id}
                  onPress={() => setFilter(item.id)}
                />
              ))}
            </View>
            {ready && history ? (
              <Text style={typography.caption}>
                {records.length} of {history.recent.length} recent detailed games · up to {HISTORY_LIMIT} stored across all difficulties
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={colours.text} accessibilityLabel="Loading game history" />
          ) : loadError || !history ? (
            <Card>
              <Text style={typography.section}>History unavailable</Text>
              <Text style={typography.body}>Your saved games could not be read. No saved data has been changed.</Text>
              <PrimaryButton title="Retry" onPress={() => setRetry((previous) => previous + 1)} />
            </Card>
          ) : (
            <Card>
              <Text style={typography.section}>No recent games</Text>
              <Text style={typography.body}>Complete a Practice game for this difficulty to see it here.</Text>
            </Card>
          )
        }
        ListFooterComponent={ready ? (
          <Text style={typography.caption}>Older detailed boards are removed automatically; lifetime statistics are preserved.</Text>
        ) : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colours.background },
  container: { padding: 20, paddingBottom: 24, gap: 16 },
  header: { gap: 16 },
  heading: { gap: 4 },
  row: { flexDirection: "row", gap: 8 },
  record: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: colours.card, borderColor: colours.border,
    borderWidth: 1, borderRadius: 12, padding: 16,
  },
  recordText: { flex: 1, gap: 4 },
  pressed: { opacity: 0.8 },
});
