import { useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { difficulties } from "../constants/difficulties";
import { typography } from "../constants/typography";

export default function PracticeScreen() {
  const router = useRouter();
  const { difficulty } = useLocalSearchParams<{ difficulty?: string }>();

  // Route parameters are external input. Validate the ID against our supported
  // difficulties so a missing or invalid parameter cannot crash the screen.
  const selected = difficulties.find((item) => item.id === difficulty);

  // Return to the previous screen when navigation history exists.
  // Otherwise, navigate directly to the default tab (Play).
  function returnToPlay() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  }

  return (
    <Screen title="Practice Game" stackScreen>
      <Card>
        <Text style={typography.section}>{selected ? selected.label : "Invalid difficulty"}</Text>
        {selected ? (
          <>
            <Text style={typography.body}>{selected.rows} × {selected.columns} · {selected.mines} mines</Text>
            <Text style={typography.body}>The selected difficulty was received. The interactive game board will be added in the gameplay batch.</Text>
          </>
        ) : (
          <Text style={typography.body}>Return to Play and select a supported difficulty.</Text>
        )}
      </Card>
      <PrimaryButton title="Return to Play" onPress={returnToPlay} />
    </Screen>
  );
}
