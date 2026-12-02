
import AsyncStorage from "@react-native-async-storage/async-storage";

// Centralized keys prevent inconsistent storage names.
export const STORAGE_KEYS = {
  SAVED_GAME: "savedGame",
  GAME_HISTORY: "gameHistory",
  SETTINGS: "settings",
} as const;

// Retrieve and deserialize a saved value.
export async function get<T>(key: string): Promise<T | null> {
  const value = await AsyncStorage.getItem(key);

  if (value === null) {
    return null;
  }

  return JSON.parse(value) as T;
}

// Serialize a value before saving it to local storage.
export async function set(
  key: string,
  value: unknown,
): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// Remove a specific value without affecting other saved data.
export async function remove(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
