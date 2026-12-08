import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { ActivityIndicator, Text } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import {
  askCoach,
  CoachingError,
  getCoachingAllowance,
} from "../lib/coaching";
import {
  summarizeCompletedBoard,
  buildGameFeedbackQuestion,
} from "../lib/game-coaching";
import type { CompletedGame } from "../lib/game-history";
import { Card } from "./Card";
import { PrimaryButton } from "./PrimaryButton";

function FeedbackRequest({ record }: { record: CompletedGame }) {
  const router = useRouter();

  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [profileRequired, setProfileRequired] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Prevent overlapping requests and track whether the component
  // is still mounted when an asynchronous request finishes.
  const busy = useRef(false);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;

    return () => {
      active.current = false;
    };
  }, []);

  // Game feedback and AI chat share the same daily allowance.
  // Retrieve the current count from the backend without consuming a request.
  const refresh = useCallback(async () => {
    if (busy.current) return;

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      const count = await getCoachingAllowance();

      if (active.current) {
        setRemaining(count);
        setProfileRequired(false);
      }
    } catch (e) {
      if (active.current) {
        setRemaining(null);

        setProfileRequired(
          e instanceof CoachingError && e.profileRequired,
        );

        setError(
          e instanceof Error
            ? e.message
            : "Unable to check allowance.",
        );
      }
    } finally {
      busy.current = false;

      if (active.current) setLoading(false);
    }
  }, []);

  // Refresh the allowance when returning to Game Details because
  // the player may have used Coaching elsewhere in the application.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  async function requestFeedback() {
    // Prevent repeated requests after feedback has been received,
    // and require a known allowance and completed player profile.
    if (
      busy.current ||
      answer ||
      remaining === null ||
      remaining === 0 ||
      profileRequired
    ) {
      return;
    }

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      // Build the question from completed-game statistics instead
      // of sending the entire board or the player's game history.
      // Feedback is independent of the AI chat conversation.
      const result = await askCoach(
        buildGameFeedbackQuestion(
          record.game,
          record.elapsedSeconds,
        ),
        [],
      );

      if (active.current) {
        // Keep feedback in component state without persisting it
        // to local storage or the player's account.
        setAnswer(result.answer);
        setRemaining(result.remaining);
      }
    } catch (e) {
      if (active.current) {
        setProfileRequired(
          e instanceof CoachingError && e.profileRequired,
        );

        setError(
          e instanceof Error
            ? e.message
            : "Unable to get feedback.",
        );

        // A failed request may still count toward the daily allowance.
        // Use the server's returned count or require another status check.
        setRemaining(
          e instanceof CoachingError && e.remaining !== undefined
            ? e.remaining
            : null,
        );
      }
    } finally {
      busy.current = false;

      if (active.current) setLoading(false);
    }
  }

  return (
    <>
      <Text style={typography.caption}>
        Get AI feedback using this completed game's difficulty, result,
        time, moves and final-board counts. These statistics are sent
        to OpenAI only when you request feedback. No board coordinates,
        game ID or personal details are sent in the prompt. AI can make
        mistakes.
      </Text>

      <Text style={typography.caption}>
        Uses one of your ten daily coaching requests. Feedback is not
        saved. A reserved request still counts if the provider fails.
      </Text>

      <Text style={typography.body}>
        {remaining === null
          ? "Daily allowance unavailable"
          : `${remaining}/10 requests remaining today`}
      </Text>

      <Text style={typography.caption}>
        Resets at midnight UTC.
      </Text>

      {loading ? (
        <ActivityIndicator
          color={colours.accent}
          accessibilityLabel="Loading game feedback"
        />
      ) : null}

      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[
            typography.body,
            { color: colours.error },
          ]}
        >
          {error}
        </Text>
      ) : null}

      {profileRequired ? (
        <>
          <Text style={typography.body}>
            Choose a unique username before requesting AI feedback.
          </Text>

          <PrimaryButton
            title="Open Profile"
            onPress={() => router.push("/(tabs)/profile")}
          />
        </>
      ) : answer ? (
        <Text selectable style={typography.body}>
          {answer}
        </Text>
      ) : (
        <PrimaryButton
          title={
            loading
              ? "Getting Feedback..."
              : error
                ? "Retry Feedback"
                : "Get AI Feedback"
          }
          onPress={() => void requestFeedback()}
          disabled={
            loading ||
            remaining === null ||
            remaining === 0
          }
        />
      )}

      <PrimaryButton
        title="Refresh Allowance"
        disabled={loading}
        onPress={() => void refresh()}
      />
    </>
  );
}

export function GameCoaching({
  record,
}: {
  record: CompletedGame;
}) {
  const { user, isLoading, isConfigured } = useAuth();
  const router = useRouter();

  // Calculate final-board statistics locally so they remain
  // available to guests and do not require an AI request.
  const summary = summarizeCompletedBoard(record.game);

  return (
    <Card>
      <Text style={typography.section}>
        Game Coaching
      </Text>

      <Text style={typography.body}>
        Safe squares revealed: {summary.safeRevealed}/{summary.safeTotal}
      </Text>

      <Text style={typography.body}>
        Correct flags: {summary.correctFlags} · Incorrect flags:{" "}
        {summary.incorrectFlags}
      </Text>

      <Text style={typography.caption}>
        These counts describe the final board, not the order of your
        moves. Flagging every mine is not required to win.
      </Text>

      {isLoading ? (
        <ActivityIndicator color={colours.accent} />
      ) : !isConfigured ? (
        <Text style={typography.body}>
          Online coaching is not configured on this device.
        </Text>
      ) : !user ? (
        <>
          <Text style={typography.body}>
            Sign in to request AI feedback.
          </Text>

          <PrimaryButton
            title="Sign In"
            onPress={() => router.push("/sign-in")}
          />
        </>
      ) : (
        // Reset feedback state when the account or completed game changes
        // so a previous response is not displayed for another game or player.
        <FeedbackRequest
          key={`${user.id}:${record.id}`}
          record={record}
        />
      )}
    </Card>
  );
}
