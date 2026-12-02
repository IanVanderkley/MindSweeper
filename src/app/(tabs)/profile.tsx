import { Text } from "react-native";
import { useRouter } from "expo-router";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function ProfileScreen() {
  const router = useRouter();
  return (
    <Screen title="Profile" subtitle="Manage your MindSweeper experience.">
      <Card>
        <Text style={typography.feature}>Guest player</Text>
        <Text style={typography.body}>
          No account is needed for Practice. Account controls will be added in a later development batch.
        </Text>
      </Card>
      <Card>
        <Text style={typography.section}>Gameplay preferences</Text>
        <Text style={typography.body}>Customize your Practice controls.</Text>
        <PrimaryButton title="Settings" onPress={() => router.push("/settings")} />
      </Card>
    </Screen>
  );
}
