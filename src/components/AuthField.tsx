import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colours } from "../constants/colours";
import { typography } from "../constants/typography";

interface AuthFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur: () => void;
  error?: string;
  email?: boolean;
  password?: boolean;
  disabled?: boolean;
}

export function AuthField({
  label, value, onChangeText, onBlur, error, email = false,
  password = false, disabled = false,
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={typography.section}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={[styles.input, error ? styles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        editable={!disabled}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={email ? "email-address" : "default"}
        secureTextEntry={password && !showPassword}
        placeholder={email ? "you@example.com" : label}
        placeholderTextColor={colours.muted}
      />
      {password ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${showPassword ? "Hide" : "Show"} ${label.toLowerCase()}`}
          disabled={disabled}
          onPress={() => setShowPassword((previous) => !previous)}
        >
          <Text style={styles.link}>{showPassword ? "Hide password" : "Show password"}</Text>
        </Pressable>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    minHeight: 48,
    backgroundColor: colours.raised,
    borderColor: colours.border,
    borderWidth: 1,
    borderRadius: 9,
    color: colours.text,
    padding: 12,
    fontSize: 16,
  },
  inputError: { borderColor: colours.error },
  error: { color: colours.error, fontSize: 13 },
  link: { color: colours.text, fontSize: 13, paddingVertical: 4 },
});
