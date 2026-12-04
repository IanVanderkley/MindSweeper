import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { typography } from "../constants/typography";

export default function CheckEmailScreen() {
  const router = useRouter();
  return (
    <Screen title="Check Your Email" subtitle="Confirm your email before signing in." stackScreen>
      <Card>
        <Text style={typography.body}>
          If your account needs confirmation, open the link sent to your email address.
          Check your spam folder if you don't see it. Return here to sign in after confirming.
        </Text>
        <PrimaryButton title="Go to Sign In" onPress={() => router.replace("/sign-in")} />
      </Card>
    </Screen>
  );
}
