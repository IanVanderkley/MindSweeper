import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useAuth } from "../../context/AuthContext";
import { colours } from "../../constants/colours";
import { typography } from "../../constants/typography";
import {
  askCoach,
  CoachingError,
  getCoachingAllowance,
  type CoachingTurn,
} from "../../lib/coaching";

function CoachChat() {
  const router = useRouter();

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<CoachingTurn[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState(true);
  const [error, setError] = useState("");
  const [profileRequired, setProfileRequired] = useState(false);

  // Use refs to prevent overlapping requests before React rerenders
  // and to track whether the component is still mounted.
  const busy = useRef(false);
  const active = useRef(true);

  // Ignore asynchronous responses after the chat has been unmounted.
  useEffect(() => {
    active.current = true;

    return () => {
      active.current = false;
    };
  }, []);

  // Retrieve the current allowance from the backend without consuming
  // a request. A failed check leaves the allowance unknown rather than
  // assuming the player still has requests available.
  const refresh = useCallback(async () => {
    busy.current = true;
    setIsBusy(true);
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
      if (active.current) {
        busy.current = false;
        setIsBusy(false);
      }
    }
  }, []);

  // Feedback from Game Details shares the same server-side allowance.
  // Refresh when the tab receives focus so requests made elsewhere
  // in the application are reflected in the displayed allowance.
  useFocusEffect(
    useCallback(() => {
      if (!busy.current) void refresh();
    }, [refresh]),
  );

  async function send() {
    const text = question.trim();

    // Prevent empty questions, overlapping requests and submissions
    // when the allowance is exhausted or could not be retrieved.
    if (
      !text ||
      busy.current ||
      remaining === null ||
      remaining === 0
    ) {
      return;
    }

    busy.current = true;
    setIsBusy(true);
    setError("");

    try {
      const result = await askCoach(text, messages);

      if (!active.current) return;

      // Keep only the last twenty messages in component state.
      // Conversation history is not saved to local storage or Supabase.
      setMessages((previous) =>
        [
          ...previous,
          { role: "user" as const, content: text },
          {
            role: "assistant" as const,
            content: result.answer,
          },
        ].slice(-20),
      );

      // Use the allowance returned by the backend rather than
      // calculating the remaining requests within the component.
      setRemaining(result.remaining);
      setQuestion("");
    } catch (e) {
      if (!active.current) return;

      setProfileRequired(
        e instanceof CoachingError && e.profileRequired,
      );

      setError(
        e instanceof Error
          ? e.message
          : "Unable to send question.",
      );

      // A failed response may still have consumed a reserved request.
      // Use the returned allowance when available; otherwise require
      // another allowance check before accepting a new question.
      setRemaining(
        e instanceof CoachingError && e.remaining !== undefined
          ? e.remaining
          : null,
      );
    } finally {
      if (active.current) {
        busy.current = false;
        setIsBusy(false);
      }
    }
  }

  // Authentication alone is not enough to access AI Coaching.
  // Direct players without a completed profile to the Profile tab.
  if (profileRequired) {
    return (
      <Card>
        <Text style={typography.section}>
          Finish your profile
        </Text>

        <Text style={typography.body}>
          Choose a unique username before using AI Coaching.
        </Text>

        <PrimaryButton
          title="Open Profile"
          onPress={() => router.push("/(tabs)/profile")}
        />

        <PrimaryButton
          title="Refresh Allowance"
          disabled={isBusy}
          onPress={() => {
            if (!busy.current) void refresh();
          }}
        />

        {error ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[
              typography.caption,
              { color: colours.error },
            ]}
          >
            {error}
          </Text>
        ) : null}
      </Card>
    );
  }

  return (
    <Card>
      <Text style={typography.section}>AI Coach</Text>

      <Text style={typography.body}>
        {remaining === null
          ? "Daily allowance unavailable"
          : `${remaining}/10 requests remaining today`}
      </Text>

      <Text style={typography.caption}>
        Resets at midnight UTC. Questions and recent replies are sent to
        OpenAI. Do not include personal information. AI can make mistakes.
        Reserved requests count even if the provider fails.
      </Text>

      {messages.length === 0 ? (
        <Text style={typography.body}>
          Try asking how to recognize a 1-2-1 pattern or when to chord a
          number.
        </Text>
      ) : (
        messages.map((message, index) => (
          <View
            key={index}
            style={[
              styles.message,
              message.role === "user" && styles.playerMessage,
            ]}
          >
            <Text style={typography.section}>
              {message.role === "user" ? "You" : "Coach"}
            </Text>

            <Text selectable style={typography.body}>
              {message.content}
            </Text>
          </View>
        ))
      )}

      <TextInput
        style={styles.input}
        accessibilityLabel="Question for the coach"
        placeholder="Ask a Minesweeper question..."
        placeholderTextColor={colours.muted}
        multiline
        maxLength={600}
        value={question}
        onChangeText={setQuestion}
        editable={!isBusy}
      />

      <Text style={typography.caption}>
        {question.length}/600 characters
      </Text>

      {isBusy ? (
        <ActivityIndicator color={colours.accent} />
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

      <PrimaryButton
        title={isBusy ? "Please wait..." : "Ask Coach"}
        onPress={() => void send()}
        disabled={
          isBusy ||
          !question.trim() ||
          remaining === null ||
          remaining === 0
        }
      />

      <PrimaryButton
        title="Refresh Allowance"
        disabled={isBusy}
        onPress={() => {
          if (!busy.current) void refresh();
        }}
      />

      {/* Clearing the local conversation does not reset the server-side allowance. */}
      <PrimaryButton
        title="Clear Chat"
        disabled={isBusy || messages.length === 0}
        onPress={() => setMessages([])}
      />

      <Text style={typography.caption}>
        Coaching is unavailable during unfinished Ranked matches.
      </Text>
    </Card>
  );
}

export default function CoachingScreen() {
  const { user, isLoading, isConfigured } = useAuth();
  const router = useRouter();

  return (
    // Keep the scrollable coaching controls reachable above the keyboard.
    <KeyboardAvoidingView
      behavior="padding"
      style={styles.keyboardArea}
    >
      <Screen
        title="Coaching"
        subtitle="Learn the logic behind each move."
      >
        <Card>
          <Text style={typography.section}>
            Minesweeper basics
          </Text>

          <Text style={typography.body}>
            Each revealed number tells you how many mines are in the
            surrounding squares, including diagonals.
          </Text>

          <Text style={typography.body}>
            If you have correctly identified all mines next to a revealed
            number, the remaining adjacent squares are safe.
          </Text>
        </Card>

        {/* Basic tips remain available to guests. Only the AI chat
            requires a configured backend and authenticated account. */}
        {isLoading ? (
          <ActivityIndicator color={colours.accent} />
        ) : !isConfigured ? (
          <Card>
            <Text style={typography.body}>
              Online coaching is not configured on this device.
            </Text>
          </Card>
        ) : !user ? (
          <Card>
            <Text style={typography.section}>
              Account required
            </Text>

            <Text style={typography.body}>
              Sign in to ask the AI coach up to ten questions per day.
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
          // Remount the chat when the account changes so messages and
          // allowance information are not carried between players.
          <CoachChat key={user.id} />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardArea: {
    flex: 1,
    backgroundColor: colours.background,
  },
  input: {
    backgroundColor: colours.raised,
    color: colours.text,
    borderColor: colours.border,
    borderWidth: 1,
    borderRadius: 9,
    padding: 12,
    minHeight: 90,
    textAlignVertical: "top",
  },
  message: {
    backgroundColor: colours.raised,
    borderRadius: 9,
    padding: 12,
    gap: 6,
  },
  playerMessage: {
    backgroundColor: colours.selected,
  },
});
