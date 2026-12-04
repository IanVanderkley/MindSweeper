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
import { signInSchema, type SignInValues } from "../schemas/auth-schema";

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, isConfigured } = useAuth();
  const [authError, setAuthError] = useState("");
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  async function onSubmit({ email, password }: SignInValues) {
    setAuthError("");
    try {
      await signIn(email, password);
      if (router.canGoBack()) router.back();
      else router.replace("/(tabs)/profile");
    } catch (error) {
      setAuthError(getAuthError(error));
    }
  }

  return (
    <Screen title="Sign In" subtitle="Access your account." stackScreen>
      <Card>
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
        {!isConfigured ? <Text style={styles.error}>Online accounts are not configured.</Text> : null}
        {authError ? <Text style={styles.error}>{authError}</Text> : null}
        <PrimaryButton
          title={isSubmitting ? "Signing in..." : "Sign In"}
          disabled={isSubmitting || !isConfigured}
          onPress={handleSubmit(onSubmit)}
        />
        <PrimaryButton
          title="Create Account"
          disabled={isSubmitting}
          onPress={() => router.replace("/sign-up")}
        />
        <Text style={typography.caption}>No account needed for Practice.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ error: { color: colours.error, fontSize: 14 } });
