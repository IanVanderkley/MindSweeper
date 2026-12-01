import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colours } from "../constants/colours";

interface CardProps {
  children: ReactNode;
}

// Children let each screen supply different content while preserving the same
// card border, padding and background from the Phase 2 design system.
export function Card({ children }: CardProps) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colours.card,
    borderColor: colours.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
});
