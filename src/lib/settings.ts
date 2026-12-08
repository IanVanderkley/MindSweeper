import { get, set, STORAGE_KEYS } from "./storage";

export interface GameplaySettings {
  flagging: "longPress" | "mode";
  chording: "tap" | "button";
}

export const DEFAULT_SETTINGS: GameplaySettings = {
  flagging: "longPress",
  chording: "tap",
};

// Defaults retain the original Practice controls for a first-time player.
export async function loadSettings(): Promise<GameplaySettings> {
  const value = await get<unknown>(STORAGE_KEYS.SETTINGS);

  if (value === null) {
    return { ...DEFAULT_SETTINGS };
  }

  if (
    typeof value !== "object" ||
    value === null ||
    !("flagging" in value) ||
    !("chording" in value) ||
    (value.flagging !== "longPress" && value.flagging !== "mode") ||
    (value.chording !== "tap" && value.chording !== "button")
  ) {
    throw new Error("Invalid gameplay settings");
  }

  return {
    flagging: value.flagging,
    chording: value.chording,
  };
}

export async function saveSettings(
  settings: GameplaySettings,
): Promise<void> {
  await set(STORAGE_KEYS.SETTINGS, settings);
}
