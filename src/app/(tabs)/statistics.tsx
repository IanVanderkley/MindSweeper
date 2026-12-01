import { Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function StatisticsScreen() {
  return (
    <Screen title="Statistics" subtitle="Track your progress.">
      <Card>
        <Text style={typography.section}>Practice history</Text>
        <Text style={typography.body}>
          Game history and statistics will be connected when local storage
          is implemented.
        </Text>
      </Card>
    </Screen>
  );
}
