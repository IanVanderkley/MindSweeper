import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colours } from "../constants/colours";
import { AuthProvider } from "../context/AuthContext";
import { PracticeProvider } from "../context/PracticeContext";

export default function RootLayout() {
  // The root Stack holds the five-tab area and full-screen routes. Gameplay
  // belongs outside the tab group so the board has as much room as possible.
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PracticeProvider>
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
            <Stack.Screen name="ranked" options={{ title: "Ranked" }} />
            <Stack.Screen name="game-history" options={{ title: "Game History" }} />
            <Stack.Screen name="game-details/[id]" options={{ title: "Game Details" }} />
            <Stack.Screen name="settings" options={{ title: "Settings" }} />
            <Stack.Screen name="sign-in" options={{ title: "Sign In" }} />
            <Stack.Screen name="sign-up" options={{ title: "Create Account" }} />
            <Stack.Screen name="check-email" options={{ title: "Check Email" }} />
          </Stack>
        </PracticeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
