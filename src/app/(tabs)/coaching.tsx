import { Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function CoachingScreen() {
  return (
    <Screen title="Coaching" subtitle="Learn the logic behind each move.">
      <Card>
        <Text style={typography.section}>Minesweeper basics</Text>
        <Text style={typography.body}>
          Each revealed number tells you how many mines are in the
          surrounding squares, including diagonals.
        </Text>
        <Text style={typography.body}>
          If you have correctly identified all mines next to a revealed
          number, the remaining adjacent squares are safe.
        </Text>
      </Card>
      <Card>
        <Text style={typography.section}>Online coaching</Text>
        <Text style={typography.body}>AI coaching is not connected in this development build.</Text>
      </Card>
    </Screen>
  );
}
