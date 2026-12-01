import { Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function LeaderboardScreen() {
  return (
    <Screen title="Leaderboard" subtitle="Compete for the top ranks.">
      <Card>
        <Text style={typography.section}>Master leaderboard</Text>
        <Text style={typography.body}>
          Online rankings will be displayed here once Ranked Mode is
          connected. No sample player results are shown.
        </Text>
      </Card>
    </Screen>
  );
}
