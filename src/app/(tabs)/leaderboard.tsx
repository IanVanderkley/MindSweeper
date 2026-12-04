import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { PrimaryButton } from "../../components/PrimaryButton";
import { RankedProgress } from "../../components/RankedProgress";
import { useAuth } from "../../context/AuthContext";
import { colours } from "../../constants/colours";
import { typography } from "../../constants/typography";
import { getLeaderboard, type LeaderboardSnapshot } from "../../lib/leaderboard";
import { rankedRules, rankTiers } from "../../lib/ranked-rules";

function LeaderboardContent({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  // Reload on tab focus and ignore requests that finish after leaving the tab.
  useFocusEffect(useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    setSnapshot(null);

    async function load() {
      try {
        const result = await getLeaderboard();
        if (active) setSnapshot(result);
      } catch {
        if (active) setError("Unable to load the leaderboard. Check your connection and try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [refresh]));

  const omniscient = rankTiers[rankTiers.length - 1];

  return (
    <>
      <Card>
        <Text style={typography.section}>Your global position</Text>
        {!signedIn ? (
          <>
            <Text style={typography.body}>Sign in to see your personal ranking after placements.</Text>
            <PrimaryButton title="Sign In" onPress={() => router.push("/sign-in")} />
          </>
        ) : snapshot?.personal ? (
          <>
            <Text style={typography.feature}>#{snapshot.personal.position.toLocaleString()}</Text>
            <RankedProgress placements={rankedRules.placementMatches} rp={snapshot.personal.rp}
              protectedFloor={snapshot.personal.protected_floor} />
          </>
        ) : (
          <Text style={typography.body}>{snapshot
            ? "Complete your profile and all ten placement matches to receive a global position."
            : "Your global position is unavailable until the leaderboard loads."}</Text>
        )}
      </Card>
      <Card>
        <Text style={[typography.section, { color: omniscient.colour }]}>Omniscient leaderboard</Text>
        <Text style={typography.caption}>Top 100 players with completed placements and at least {omniscient.minimumRP.toLocaleString()} RP.</Text>
        {isLoading ? <ActivityIndicator color={colours.accent} /> : error ? (
          <Text style={[typography.body, { color: colours.error }]}>{error}</Text>
        ) : snapshot && snapshot.players.length === 0 ? (
          <Text style={typography.body}>No players have reached Omniscient yet.</Text>
        ) : snapshot?.players.map((player) => (
          <View key={player.username} style={styles.player}>
            <Text style={typography.section}>#{player.position}</Text>
            <Text style={[typography.section, styles.username]}>{player.username}</Text>
            <Text style={[typography.section, { color: omniscient.colour }]}>{player.rp.toLocaleString()} RP</Text>
          </View>
        ))}
        <PrimaryButton title={error ? "Try Again" : "Refresh Leaderboard"} disabled={isLoading}
          onPress={() => setRefresh((value) => value + 1)} />
      </Card>
    </>
  );
}

export default function LeaderboardScreen() {
  const { user, isLoading, isConfigured } = useAuth();

  return (
    <Screen title="Leaderboard" subtitle="Compete for the top ranks.">
      {isLoading ? <ActivityIndicator color={colours.accent} /> : !isConfigured ? (
        <Card><Text style={typography.body}>Online rankings are not configured on this device.</Text></Card>
      ) : (
        // Remount when the account changes so another player's position is never retained.
        <LeaderboardContent key={user?.id ?? "guest"} signedIn={user !== null} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  player: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colours.border },
  username: { flex: 1, flexShrink: 1 },
});
