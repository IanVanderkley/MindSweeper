import { requireSupabase } from "./supabase";

export interface PlayerProfile {
  id: string;
  username: string;
  created_at: string;
}

export async function getProfile(userId: string): Promise<PlayerProfile | null> {
  const { data, error } = await requireSupabase()
    .from("profiles")
    .select("id, username, created_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error("Unable to load your profile. Try again.");
  return data;
}

export async function createProfile(userId: string, username: string): Promise<PlayerProfile> {
  const { data, error } = await requireSupabase()
    .from("profiles")
    .insert({ id: userId, username })
    .select("id, username, created_at")
    .single();

  if (error?.code === "23505") {
    // A previous request may have saved the profile before the response arrived.
    const existing = await getProfile(userId);
    if (existing) return existing;
    throw new Error("That username is already taken. Choose another one.");
  }
  if (error || !data) throw new Error("Unable to save your profile. Try again.");
  return data;
}
