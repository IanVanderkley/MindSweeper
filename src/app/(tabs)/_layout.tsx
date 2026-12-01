import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { colours } from "../../constants/colours";

// Restrict icon names to the values supported by Ionicons, as in the course demo.
type IconName = ComponentProps<typeof Ionicons>["name"];

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Play", icon: "game-controller-outline" },
  { name: "statistics", title: "Stats", icon: "stats-chart-outline" },
  { name: "coaching", title: "Coach", icon: "bulb-outline" },
  { name: "leaderboard", title: "Ranks", icon: "trophy-outline" },
  { name: "profile", title: "Profile", icon: "person-outline" },
];

export default function TabLayout() {
  // Map the configuration array to screens so all tabs share one visual style.
  // Each name matches the filename inside the (tabs) route group.
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colours.background },
        tabBarActiveTintColor: colours.accent,
        tabBarInactiveTintColor: colours.muted,
        tabBarStyle: {
          backgroundColor: colours.card,
          borderTopColor: colours.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icon} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
