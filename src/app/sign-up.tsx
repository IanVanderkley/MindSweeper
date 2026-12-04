import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { AuthField } from "../components/AuthField";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import { useAuth } from "../context/AuthContext";
import { getAuthError } from "../lib/auth-error";
import { signUpSchema, type SignUpValues } from "../schemas/auth-schema";

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, isConfigured } = useAuth();
  const [authError, setAuthError] = useState("");
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { username: "", email: "", password: "", confirmPassword: "" },
    mode: "onSubmit",
  });

  async function onSubmit({ username, email, password }: SignUpValues) {
    setAuthError("");
    try {
      const session = await signUp(email, password, username);
      if (!session) router.replace("/check-email");
      else if (router.canGoBack()) router.back();
      else router.replace("/(tabs)/profile");
    } catch (error) {
      setAuthError(getAuthError(error));
    }
  }

  return (
    <Screen title="Create Account" subtitle="Choose a username to begin." stackScreen>
      <Card>
        <Controller
          control={control}
          name="username"
          render={({ field, fieldState }) => (
            <AuthField
              label="Username"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              disabled={isSubmitting}
            />
          )}
        />
        <Text style={typography.caption}>3–20 letters, numbers or underscores. Confirm your username in Profile after signing in. Names are not reserved until then.</Text>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <AuthField
              label="Email" email
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              disabled={isSubmitting}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <AuthField
              label="Password" password
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              disabled={isSubmitting}
            />
          )}
        />
        <Text style={typography.caption}>At least 8 characters, one uppercase letter, one lowercase letter and one number.</Text>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <AuthField
              label="Confirm Password" password
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              disabled={isSubmitting}
            />
          )}
        />
        {!isConfigured ? <Text style={styles.error}>Online accounts are not configured.</Text> : null}
        {authError ? <Text style={styles.error}>{authError}</Text> : null}
        <PrimaryButton
          title={isSubmitting ? "Creating account..." : "Create Account"}
          disabled={isSubmitting || !isConfigured}
          onPress={handleSubmit(onSubmit)}
        />
        <PrimaryButton
          title="Already have an account? Sign In"
          disabled={isSubmitting}
          onPress={() => router.replace("/sign-in")}
        />
        <Text style={typography.caption}>No account needed for Practice.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ error: { color: colours.error, fontSize: 14 } });
