import { StyleSheet, Text, View } from "react-native";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { getRankProgress, rankedRules } from "../lib/ranked-rules";

interface RankedProgressProps {
  placements: number;
  rp: number | null;
  protectedFloor: number | null;
}

export function RankedProgress({ placements, rp, protectedFloor }: RankedProgressProps) {
  const progress = rp === null ? null : getRankProgress(rp, protectedFloor);
  const fraction = progress ? progress.fraction : Math.max(0, Math.min(1, placements / rankedRules.placementMatches));
  const fill = progress?.rank.colour ?? colours.accent;

  return (
    <View style={styles.container}>
      <Text style={[typography.feature, { color: fill }]}>{progress?.rank.label ?? "Unranked"}</Text>
      {rp === null ? (
        <Text style={typography.body}>Placements: {placements}/{rankedRules.placementMatches}</Text>
      ) : <Text style={typography.section}>{rp.toLocaleString()} RP</Text>}
      {(!progress || progress.nextRank !== null) && (
        <View style={styles.track} accessible accessibilityLabel={progress ? `${Math.round(fraction * 100)} percent toward next division` : `${placements} of ${rankedRules.placementMatches} placements completed`}>
          <View style={[styles.fill, { backgroundColor: fill, width: `${fraction * 100}%` }]} />
        </View>
      )}
      {rp === null ? (
        <Text style={typography.caption}>Your rank and RP are revealed after all placements.</Text>
      ) : progress?.nextRank ? (
        <Text style={typography.caption}>{progress.remaining.toLocaleString()} RP to {progress.nextRank}</Text>
      ) : (
        <Text style={typography.caption}>Highest competitive rank</Text>
      )}
      {rp !== null && protectedFloor !== null && (
        <Text style={[typography.caption, { color: colours.warning }]}>Demotion protection active. Another loss will demote you.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: colours.raised, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4 },
});
