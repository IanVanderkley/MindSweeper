import { Pressable, StyleSheet, Text } from "react-native";
import { colours } from "../constants/colours";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
}

export function PrimaryButton({ title, onPress }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    padding: 12,
    backgroundColor: colours.primaryButton,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.8 },
  label: { color: colours.text, fontSize: 14, fontWeight: "700", textAlign: "center" },
});
