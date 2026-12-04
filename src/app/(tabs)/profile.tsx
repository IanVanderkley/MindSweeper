import { useState } from "react";
import { Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { PlayerProfileDetails } from "../../components/PlayerProfileDetails";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { Card } from "../../components/Card";
import { useAuth } from "../../context/AuthContext";
import { typography } from "../../constants/typography";
import { colours } from "../../constants/colours";
import { getAuthError } from "../../lib/auth-error";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isLoading, isConfigured, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");

  async function handleSignOut() {
    setIsSigningOut(true);
    setAuthError("");
    try {
      await signOut();
    } catch (error) {
      setAuthError(getAuthError(error));
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <Screen title="Profile" subtitle="Manage your MindSweeper experience.">
      <Card>
        {isLoading ? (
          <Text style={typography.body}>Loading account...</Text>
        ) : user ? (
          <>
            <Text style={typography.feature}>Signed-in player</Text>
            <Text style={typography.body}>{user.email}</Text>
            <PlayerProfileDetails
              key={user.id}
              userId={user.id}
              requestedUsername={typeof user.user_metadata.username === "string"
                ? user.user_metadata.username : ""}
            />
            <PrimaryButton title={isSigningOut ? "Signing out..." : "Sign Out"}
              disabled={isSigningOut} onPress={handleSignOut} />
          </>
        ) : (
          <>
            <Text style={typography.feature}>Guest player</Text>
            <Text style={typography.body}>No account is needed for Practice.</Text>
            {isConfigured ? (
              <>
                <PrimaryButton title="Sign In" onPress={() => router.push("/sign-in")} />
                <PrimaryButton title="Create Account" onPress={() => router.push("/sign-up")} />
              </>
            ) : <Text style={typography.caption}>Online accounts are not configured.</Text>}
          </>
        )}
        {authError ? <Text style={styles.error}>{authError}</Text> : null}
      </Card>
      <Card>
        <Text style={typography.section}>Gameplay preferences</Text>
        <Text style={typography.body}>Customize your Practice controls.</Text>
        <PrimaryButton title="Settings" onPress={() => router.push("/settings")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ error: { color: colours.error, fontSize: 14 } });
