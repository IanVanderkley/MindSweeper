import { Text } from "react-native";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { typography } from "../../constants/typography";

export default function CoachingScreen() {
  return (
    <Screen title="Coaching" subtitle="Learn the logic behind each move.">
      <Card>
        <Text style={typography.section}>Minesweeper basics</Text>
        <Text style={typography.body}>Each revealed number tells you how many mines are in the eight surrounding squares, including diagonals.</Text>
        <Text style={typography.body}>If a revealed number already has the correct number of adjacent mines identified, the remaining adjacent squares are safe.</Text>
      </Card>
      <Card>
        <Text style={typography.section}>Online coaching</Text>
        <Text style={typography.body}>AI coaching is not connected in this development build.</Text>
      </Card>
    </Screen>
  );
}
