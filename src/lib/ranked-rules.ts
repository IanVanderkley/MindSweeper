// Shared presentation rules for the Ranked interface.
// The backend is responsible for rating calculations and match settlement.
export const rankedRules = {
  difficulty: "intermediate",
  placementMatches: 10,
  startingRP: 1000,
  placementChange: 40,
  regularChange: 20,
  divisionWidth: 100,
} as const;

export const rankTiers = [
  { name: "Copper", minimumRP: 0, colour: "#D69A67" },
  { name: "Bronze", minimumRP: 300, colour: "#CD8B55" },
  { name: "Silver", minimumRP: 600, colour: "#B9C5D3" },
  { name: "Gold", minimumRP: 900, colour: "#E6B93D" },
  { name: "Platinum", minimumRP: 1200, colour: "#65C7C5" },
  { name: "Emerald", minimumRP: 1500, colour: "#65D9A2" },
  { name: "Diamond", minimumRP: 1800, colour: "#83A9F4" },
  { name: "Omniscient", minimumRP: 2100, colour: "#B58AF5" },
] as const;

// Convert an RP value into its natural rank and division.
// Placement results and demotion protection are determined by the backend.
export function getRank(rp: number) {
  if (!Number.isSafeInteger(rp)) throw new RangeError("RP must be a whole number.");
  const tier = [...rankTiers].reverse().find((item) => rp >= item.minimumRP) ?? rankTiers[0];
  const division = tier.name === "Omniscient"
    ? null
    : (["III", "II", "I"] as const)[Math.min(2, Math.max(0,
        Math.floor((rp - tier.minimumRP) / rankedRules.divisionWidth),
      ))];

  return {
    tier: tier.name,
    division,
    label: division ? `${tier.name} ${division}` : tier.name,
    colour: tier.colour,
  };
}

// Generate the RP range displayed beside each tier in the Ranked lobby.
export function getRankRange(index: number): string {
  const tier = rankTiers[index];
  const next = rankTiers[index + 1];
  if (!tier) throw new RangeError("Invalid rank tier.");
  if (index === 0) return `Below ${next.minimumRP} RP`;
  if (!next) return `${tier.minimumRP.toLocaleString()}+ RP`;
  return `${tier.minimumRP.toLocaleString()}–${(next.minimumRP - 1).toLocaleString()} RP`;
}

// Use the protected floor to determine the displayed rank, but calculate
// progress toward the next division using the player's actual RP balance.
export function getRankProgress(rp: number, protectedFloor: number | null = null) {
  const displayedRP = Math.max(rp, protectedFloor ?? rp);
  const rank = getRank(displayedRP);
  if (rank.division === null) {
    return { rank, fraction: 1, nextRank: null, remaining: 0 };
  }
  const floor = Math.max(0, Math.floor(displayedRP / rankedRules.divisionWidth) * rankedRules.divisionWidth);
  const next = floor + rankedRules.divisionWidth;
  return {
    rank,
    fraction: Math.max(0, Math.min(1, (rp - floor) / rankedRules.divisionWidth)),
    nextRank: getRank(next).label,
    remaining: next - rp,
  };
}
