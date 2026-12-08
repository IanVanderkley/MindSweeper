import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { OptionButton } from "../components/OptionButton";
import { PrimaryButton } from "../components/PrimaryButton";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type GameplaySettings,
} from "../lib/settings";

export default function SettingsScreen() {
  const [settings, setSettings] = useState<GameplaySettings | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const writing = useRef(false);

  useEffect(() => {
    let active = true;

    async function read() {
      setLoadError(false);

      try {
        const value = await loadSettings();

        if (active) setSettings(value);
      } catch {
        if (active) setLoadError(true);
      }
    }

    void read();

    return () => {
      active = false;
    };
  }, [retry]);

  // Only display a change after it has been written successfully. Disable
  // the controls while saving; the ref also guards presses before React rerenders.
  async function update(next: GameplaySettings) {
    if (writing.current) return;

    writing.current = true;
    setSaving(true);
    setSaveError(false);

    try {
      await saveSettings(next);
      setSettings(next);
      setLoadError(false);
    } catch {
      setSaveError(true);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return (
    <Screen
      title="Settings"
      subtitle="Customize your MindSweeper experience."
      stackScreen
    >
      {saveError ? (
        <Text style={styles.error}>
          Settings could not be saved. Please try again.
        </Text>
      ) : null}

      {saving ? (
        <Text
          accessibilityLiveRegion="polite"
          style={typography.caption}
        >
          Saving changes…
        </Text>
      ) : null}

      {!settings ? (
        loadError ? (
          <Card>
            <Text style={typography.body}>
              Saved settings could not be read. Retry or explicitly
              reset to defaults.
            </Text>

            <PrimaryButton
              disabled={saving}
              title="Retry"
              onPress={() => setRetry((previous) => previous + 1)}
            />

            <OptionButton
              disabled={saving}
              title="Reset to Defaults"
              selected={false}
              onPress={() => void update({ ...DEFAULT_SETTINGS })}
            />
          </Card>
        ) : (
          <ActivityIndicator color={colours.text} />
        )
      ) : (
        <>
          <Card>
            <Text style={typography.section}>Gameplay</Text>
            <Text style={typography.body}>Flag controls</Text>

            <View style={styles.row}>
              <OptionButton
                disabled={saving}
                title="Long Press"
                selected={settings.flagging === "longPress"}
                onPress={() =>
                  void update({ ...settings, flagging: "longPress" })
                }
              />

              <OptionButton
                disabled={saving}
                title="Flag Mode"
                selected={settings.flagging === "mode"}
                onPress={() =>
                  void update({ ...settings, flagging: "mode" })
                }
              />
            </View>

            <Text style={typography.caption}>
              {settings.flagging === "longPress"
                ? "Hold a covered square to flag it. Flag Mode remains available."
                : "Use Flag Mode to place or remove flags. Long-press flagging is disabled."}
            </Text>

            <Text style={typography.body}>Chording</Text>

            <View style={styles.row}>
              <OptionButton
                disabled={saving}
                title="Tap Number"
                selected={settings.chording === "tap"}
                onPress={() =>
                  void update({ ...settings, chording: "tap" })
                }
              />

              <OptionButton
                disabled={saving}
                title="Chord Button"
                selected={settings.chording === "button"}
                onPress={() =>
                  void update({ ...settings, chording: "button" })
                }
              />
            </View>

            <Text style={typography.caption}>
              {settings.chording === "tap"
                ? "Tap a revealed number to chord when its flag count matches."
                : "Select a revealed number, then press Chord Selected Number."}
            </Text>
          </Card>

          <PrimaryButton
            disabled={saving}
            title="Reset to Defaults"
            onPress={() => void update({ ...DEFAULT_SETTINGS })}
          />

          <Text style={typography.caption}>
            Changes are saved automatically on this device.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  error: {
    color: colours.error,
    fontSize: 14,
  },
});
