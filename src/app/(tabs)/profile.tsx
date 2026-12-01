import { Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function ProfileScreen() {
  return (
    <Screen title="Profile" subtitle="Manage your MindSweeper experience.">
      <Card>
        <Text style={typography.feature}>Guest player</Text>
        <Text style={typography.body}>
          No account is needed for Practice. Account and settings controls
          will be added in later development batches.
        </Text>
      </Card>
    </Screen>
  );
}
