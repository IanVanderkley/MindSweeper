import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthField } from "./AuthField";
import { PrimaryButton } from "./PrimaryButton";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import {
  createProfile,
  getProfile,
  type PlayerProfile,
} from "../lib/profiles";
import {
  profileSchema,
  type ProfileValues,
} from "../schemas/auth-schema";

interface PlayerProfileDetailsProps {
  userId: string;
  requestedUsername: string;
}

export function PlayerProfileDetails({
  userId,
  requestedUsername,
}: PlayerProfileDetailsProps) {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [retry, setRetry] = useState(0);

  // Prefill the username requested during registration. The username is
  // not reserved until the player successfully creates their profile.
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: requestedUsername },
    mode: "onSubmit",
  });

  // Authentication and player profiles are stored separately. A signed-in
  // user may still need to create a profile before accessing online features.
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError("");

      try {
        const result = await getProfile(userId);

        if (active) {
          setProfile(result);
        }
      } catch {
        if (active) {
          setLoadError(
            "Unable to load your profile. Check your connection.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    // Ignore outdated requests if the component unmounts or the user changes.
    return () => {
      active = false;
    };
  }, [userId, retry]);

  // The form schema validates the username format, while the database
  // enforces uniqueness. Only display the completed profile after saving.
  async function onSubmit({ username }: ProfileValues) {
    setSaveError("");

    try {
      setProfile(await createProfile(userId, username));
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to save your profile.",
      );
    }
  }

  if (isLoading) {
    return (
      <Text style={typography.caption}>
        Loading profile...
      </Text>
    );
  }

  // A failed profile request does not necessarily mean the profile is missing.
  // Let the player retry before presenting the profile creation form.
  if (loadError) {
    return (
      <>
        <Text style={styles.error}>{loadError}</Text>

        <PrimaryButton
          title="Try Again"
          onPress={() => setRetry((previous) => previous + 1)}
        />
      </>
    );
  }

  if (profile) {
    return (
      <>
        <Text style={typography.title}>
          {profile.username}
        </Text>

        <Text style={typography.caption}>
          Online profile ready. You can now play Ranked and use AI Coaching.
        </Text>
      </>
    );
  }

  return (
    <>
      <Text style={typography.section}>
        Finish setting up your profile
      </Text>

      <Text style={typography.body}>
        Choose a unique username for your player profile.
      </Text>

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

      <Text style={typography.caption}>
        3–20 letters, numbers or underscores. Username changes are not
        available yet.
      </Text>

      {saveError ? (
        <Text style={styles.error}>{saveError}</Text>
      ) : null}

      <PrimaryButton
        title={isSubmitting ? "Saving..." : "Confirm Username"}
        disabled={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colours.error,
    fontSize: 14,
  },
});
