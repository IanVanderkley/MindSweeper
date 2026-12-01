import { Pressable, StyleSheet, Text } from "react-native";
import { colours } from "../constants/colours";

interface OptionButtonProps {
  title: string;
  selected: boolean;
  onPress: () => void;
}

// This is a controlled component: the parent owns the selection, and this
// component simply displays the value and reports presses through its callback.
export function OptionButton({ title, selected, onPress }: OptionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? `${title}, selected` : title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colours.unselected,
    backgroundColor: colours.unselected,
  },
  selected: { backgroundColor: colours.selected, borderColor: colours.accent },
  pressed: { opacity: 0.8 },
  label: { color: colours.secondaryText, fontSize: 12, fontWeight: "700", textAlign: "center" },
  selectedLabel: { color: colours.text },
});
