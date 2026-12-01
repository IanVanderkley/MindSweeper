import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colours } from "../constants/colours";

export default function RootLayout() {
  // The root Stack holds the five-tab area and full-screen routes. Gameplay
  // belongs outside the tab group so the board has as much room as possible.
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colours.card },
          headerTintColor: colours.text,
          contentStyle: { backgroundColor: colours.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="practice" options={{ title: "Practice" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
