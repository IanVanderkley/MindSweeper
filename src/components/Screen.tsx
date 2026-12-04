import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";

interface ScreenProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  stackScreen?: boolean;
}

// A shared screen layout gives all five tabs the same margins and title style.
// ScrollView keeps content reachable on smaller Android screens. The tab bar
// handles its own bottom inset; a stack screen instead needs a bottom safe area.
export function Screen({ title, subtitle, children, stackScreen = false }: ScreenProps) {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={stackScreen ? ["left", "right", "bottom"] : ["top", "left", "right"]}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={typography.title}>{title}</Text>
          {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colours.background },
  container: { padding: 20, gap: 16, paddingBottom: 24 },
  heading: { gap: 4 },
});
