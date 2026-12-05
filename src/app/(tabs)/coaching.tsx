import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useAuth } from "../../context/AuthContext";
import { colours } from "../../constants/colours";
import { typography } from "../../constants/typography";
import { askCoach, CoachingError, getCoachingAllowance, type CoachingTurn } from "../../lib/coaching";

function CoachChat() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<CoachingTurn[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState(true);
  const [error, setError] = useState("");
  const [profileRequired, setProfileRequired] = useState(false);
  const busy = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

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
        setProfileRequired(e instanceof CoachingError && e.profileRequired);
        setError(e instanceof Error ? e.message : "Unable to check allowance.");
      }
    } finally {
      if (active.current) { busy.current = false; setIsBusy(false); }
    }
  }, []);

  // Feedback from Game Details shares the same server-side allowance.
  useFocusEffect(useCallback(() => {
    if (!busy.current) void refresh();
  }, [refresh]));

  async function send() {
    const text = question.trim();
    if (!text || busy.current || remaining === null || remaining === 0) return;
    busy.current = true;
    setIsBusy(true);
    setError("");
    try {
      const result = await askCoach(text, messages);
      if (!active.current) return;
      setMessages((previous) => [...previous, { role: "user" as const, content: text },
        { role: "assistant" as const, content: result.answer }].slice(-20));
      setRemaining(result.remaining);
      setQuestion("");
    } catch (e) {
      if (!active.current) return;
      setProfileRequired(e instanceof CoachingError && e.profileRequired);
      setError(e instanceof Error ? e.message : "Unable to send question.");
      setRemaining(e instanceof CoachingError && e.remaining !== undefined ? e.remaining : null);
    } finally {
      if (active.current) { busy.current = false; setIsBusy(false); }
    }
  }

  if (profileRequired) return (
    <Card>
      <Text style={typography.section}>Finish your profile</Text>
      <Text style={typography.body}>Choose a unique username before using AI Coaching.</Text>
      <PrimaryButton title="Open Profile" onPress={() => router.push("/(tabs)/profile")} />
      <PrimaryButton title="Refresh Allowance" disabled={isBusy} onPress={() => { if (!busy.current) void refresh(); }} />
      {error ? <Text accessibilityLiveRegion="polite" style={[typography.caption, { color: colours.error }]}>{error}</Text> : null}
    </Card>
  );

  return (
    <Card>
      <Text style={typography.section}>AI Coach</Text>
      <Text style={typography.body}>{remaining === null ? "Daily allowance unavailable" : `${remaining}/10 requests remaining today`}</Text>
      <Text style={typography.caption}>Resets at midnight UTC. Questions and recent replies are sent to OpenAI. Do not include personal information. AI can make mistakes. Reserved requests count even if the provider fails.</Text>
      {messages.length === 0 ? <Text style={typography.body}>Try asking how to recognize a 1-2-1 pattern or when to chord a number.</Text> : messages.map((message, index) => (
        <View key={index} style={[styles.message, message.role === "user" && styles.playerMessage]}>
          <Text style={typography.section}>{message.role === "user" ? "You" : "Coach"}</Text>
          <Text selectable style={typography.body}>{message.content}</Text>
        </View>
      ))}
      <TextInput style={styles.input} accessibilityLabel="Question for the coach" placeholder="Ask a Minesweeper question..."
        placeholderTextColor={colours.muted} multiline maxLength={600} value={question} onChangeText={setQuestion} editable={!isBusy} />
      <Text style={typography.caption}>{question.length}/600 characters</Text>
      {isBusy ? <ActivityIndicator color={colours.accent} /> : null}
      {error ? <Text accessibilityLiveRegion="polite" style={[typography.body, { color: colours.error }]}>{error}</Text> : null}
      <PrimaryButton title={isBusy ? "Please wait..." : "Ask Coach"} onPress={() => void send()}
        disabled={isBusy || !question.trim() || remaining === null || remaining === 0} />
      <PrimaryButton title="Refresh Allowance" disabled={isBusy} onPress={() => { if (!busy.current) void refresh(); }} />
      <PrimaryButton title="Clear Chat" disabled={isBusy || messages.length === 0} onPress={() => setMessages([])} />
      <Text style={typography.caption}>Coaching is unavailable during unfinished Ranked matches.</Text>
    </Card>
  );
}

export default function CoachingScreen() {
  const { user, isLoading, isConfigured } = useAuth();
  const router = useRouter();
  return (
    // Keep the scrollable coaching controls reachable above the keyboard.
    <KeyboardAvoidingView behavior="padding" style={styles.keyboardArea}>
      <Screen title="Coaching" subtitle="Learn the logic behind each move.">
        <Card>
          <Text style={typography.section}>Minesweeper basics</Text>
          <Text style={typography.body}>Each revealed number tells you how many mines are in the surrounding squares, including diagonals.</Text>
          <Text style={typography.body}>If you have correctly identified all mines next to a revealed number, the remaining adjacent squares are safe.</Text>
        </Card>
        {isLoading ? <ActivityIndicator color={colours.accent} /> : !isConfigured ? (
          <Card><Text style={typography.body}>Online coaching is not configured on this device.</Text></Card>
        ) : !user ? (
          <Card>
            <Text style={typography.section}>Account required</Text>
            <Text style={typography.body}>Sign in to ask the AI coach up to ten questions per day.</Text>
            <PrimaryButton title="Sign In" onPress={() => router.push("/sign-in")} />
            <PrimaryButton title="Create Account" onPress={() => router.push("/sign-up")} />
          </Card>
        ) : <CoachChat key={user.id} />}
      </Screen>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  keyboardArea: { flex: 1, backgroundColor: colours.background },
  input: { backgroundColor: colours.raised, color: colours.text, borderColor: colours.border, borderWidth: 1,
    borderRadius: 9, padding: 12, minHeight: 90, textAlignVertical: "top" },
  message: { backgroundColor: colours.raised, borderRadius: 9, padding: 12, gap: 6 },
  playerMessage: { backgroundColor: colours.selected },
});
