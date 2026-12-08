import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { RankedMatch } from "../components/RankedMatch";
import { RankedProgress } from "../components/RankedProgress";
import { Screen } from "../components/Screen";
import { colours } from "../constants/colours";
import { difficulties } from "../constants/difficulties";
import { typography } from "../constants/typography";
import { useAuth } from "../context/AuthContext";
import { getProfile, type PlayerProfile } from "../lib/profiles";
import {
  getRankedSummary,
  startRankedMatch,
  settleRankedMatch,
  type RankedSummary,
} from "../lib/ranked";
import { loadSettings, type GameplaySettings } from "../lib/settings";
import { getRankRange, rankedRules, rankTiers } from "../lib/ranked-rules";

function RankedAccess({ userId }: { userId: string }) {
  const router = useRouter();

  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [summary, setSummary] = useState<RankedSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [match, setMatch] = useState<{
    id: string;
    settings: GameplaySettings;
    before: RankedSummary;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  // A ref prevents overlapping start and forfeit requests before
  // React rerenders and disables the corresponding buttons.
  const opening = useRef(false);
  const [actionError, setActionError] = useState("");

  // Block Android back navigation while a match is being created
  // or forfeited so the backend operation can finish.
  useEffect(() => {
    if (!busy) return;

    const listener = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true,
    );

    return () => listener.remove();
  }, [busy]);

  // Changing retry reruns the loading effect to retrieve current progression.
  function refresh() {
    setLoading(true);
    setRetry((value) => value + 1);
  }

  async function start() {
    if (opening.current || !summary || summary.active_match_id) return;

    opening.current = true;
    setBusy(true);
    setActionError("");

    try {
      const settings = await loadSettings();

      // Check the latest backend state before creating a match.
      // An unfinished match must be settled before a new one can begin.
      const current = await getRankedSummary();

      if (current.active_match_id) {
        setSummary(current);
        return;
      }

      // Keep the pre-match progression for comparison on the results screen.
      const id = await startRankedMatch();
      setMatch({ id, settings, before: current });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not start the match. Check your connection and retry.",
      );

      refresh();
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }

  function confirmForfeit(id: string) {
    Alert.alert(
      "Forfeit unfinished match?",
      "This counts as a loss. The old board cannot be recovered in this version.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Forfeit",
          style: "destructive",
          onPress: () => void abandon(id),
        },
      ],
    );
  }

  // Ranked boards are not persisted locally. Settle an unfinished
  // match as a forfeit before allowing the player to start again.
  async function abandon(id: string) {
    if (opening.current) return;

    opening.current = true;
    setBusy(true);
    setActionError("");

    try {
      await settleRankedMatch(id, "forfeit");
      refresh();
    } catch {
      setActionError(
        "Could not settle the unfinished match. Reconnect and retry.",
      );
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }

  // Load Ranked progress only after confirming that a player profile exists.
  // Ignore outdated requests when the effect is cleaned up.
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError(false);
      setProfile(null);
      setSummary(null);

      try {
        const result = await getProfile(userId);

        if (!active) return;

        setProfile(result);

        if (result) {
          const progress = await getRankedSummary();

          if (active) setSummary(progress);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [userId, retry]);

  // Keep gameplay separate from the lobby. The match ID is the key
  // so each new match starts with independent component state.
  if (match) {
    return (
      <RankedMatch
        key={match.id}
        matchId={match.id}
        settings={match.settings}
        before={match.before}
        onReturn={() => {
          setMatch(null);
          refresh();
        }}
      />
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Ranked",
          headerBackVisible: !busy,
          gestureEnabled: !busy,
        }}
      />

      <Card>
        {loading ? (
          <ActivityIndicator color={colours.text} />
        ) : error ? (
          <>
            <Text style={typography.section}>
              Connection unavailable
            </Text>

            <Text style={typography.body}>
              Ranked requires an internet connection. Check your connection
              and try again.
            </Text>

            <PrimaryButton
              title="Retry"
              onPress={() => setRetry((value) => value + 1)}
            />
          </>
        ) : !profile ? (
          <>
            <Text style={typography.section}>
              Finish your profile
            </Text>

            <Text style={typography.body}>
              Choose a unique username before playing Ranked.
            </Text>

            <PrimaryButton
              title="Open Profile"
              onPress={() => router.replace("/(tabs)/profile")}
            />
          </>
        ) : (
          <>
            <Text style={typography.section}>
              {profile.username}
            </Text>

            {summary && (
              <RankedProgress
                placements={summary.placements}
                rp={summary.rp}
                protectedFloor={summary.protected_floor}
              />
            )}

            {summary?.active_match_id ? (
              <>
                <Text style={typography.caption}>
                  An unfinished Ranked match exists. This version cannot
                  restore the board after closing the app.
                </Text>

                <PrimaryButton
                  title="Forfeit Unfinished Match"
                  disabled={busy}
                  onPress={() => confirmForfeit(summary.active_match_id!)}
                />
              </>
            ) : summary ? (
              <PrimaryButton
                title={
                  busy
                    ? "Starting..."
                    : summary.rp === null
                      ? "Start Placement Match"
                      : "Start Ranked Match"
                }
                disabled={busy}
                onPress={() => void start()}
              />
            ) : null}

            {actionError ? (
              <Text style={[typography.body, { color: colours.error }]}>
                {actionError}
              </Text>
            ) : null}
          </>
        )}
      </Card>

      <RankedRules />
    </>
  );
}

// Restrict Ranked access without requiring an account for offline Practice.
export default function RankedScreen() {
  const router = useRouter();
  const { user, isLoading, isConfigured } = useAuth();

  return (
    <Screen
      title="Ranked Mode"
      subtitle="Competitive Minesweeper"
      stackScreen
    >
      {isLoading ? (
        <ActivityIndicator color={colours.text} />
      ) : !isConfigured ? (
        <Card>
          <Text style={typography.section}>
            Ranked unavailable
          </Text>

          <Text style={typography.body}>
            Online services are not configured. You can still play Practice.
          </Text>
        </Card>
      ) : !user ? (
        <Card>
          <Text style={typography.section}>
            Account required
          </Text>

          <Text style={typography.body}>
            Sign in and complete your profile to access Ranked. Practice
            does not require an account.
          </Text>

          <PrimaryButton
            title="Sign In"
            onPress={() => router.push("/sign-in")}
          />

          <PrimaryButton
            title="Create Account"
            onPress={() => router.push("/sign-up")}
          />
        </Card>
      ) : (
        <RankedAccess key={user.id} userId={user.id} />
      )}

      {!user && !isLoading && <RankedRules />}
    </Screen>
  );
}

function RankedRules() {
  const board = difficulties.find(
    (item) => item.id === rankedRules.difficulty,
  )!;

  return (
    <>
      <Card>
        <Text style={typography.section}>
          Match rules
        </Text>

        <Text style={typography.body}>
          {board.label} · {board.rows} × {board.columns} · {board.mines} mines
        </Text>

        <Text style={typography.body}>
          {rankedRules.placementMatches} placement matches before your
          first rank is revealed.
        </Text>

        <Text style={typography.body}>
          Placements: +{rankedRules.placementChange} RP per win /
          -{rankedRules.placementChange} RP per loss.
        </Text>

        <Text style={typography.body}>
          Ranked: +{rankedRules.regularChange} RP per win /
          -{rankedRules.regularChange} RP per loss, before demotion protection.
        </Text>
      </Card>

      <Card>
        <Text style={typography.section}>
          Rank ladder
        </Text>

        {rankTiers.map((tier, index) => (
          <View key={tier.name} style={styles.rankRow}>
            <View
              style={[
                styles.rankMarker,
                { backgroundColor: tier.colour },
              ]}
            />

            <View style={styles.rankText}>
              <Text style={[typography.section, { color: tier.colour }]}>
                {tier.name}
              </Text>

              <Text style={typography.caption}>
                {tier.name === "Omniscient"
                  ? "No divisions"
                  : "III · II · I"}
              </Text>
            </View>

            <Text style={typography.caption}>
              {getRankRange(index)}
            </Text>
          </View>
        ))}

        <Text style={typography.caption}>
          Division III is the lowest and Division I is the highest within
          each tier. Omniscient players qualify for the public leaderboard
          after placements.
        </Text>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rankMarker: {
    width: 8,
    height: 30,
    borderRadius: 4,
  },
  rankText: {
    flex: 1,
    gap: 2,
  },
});
