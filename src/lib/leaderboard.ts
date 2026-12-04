import { requireSupabase } from "./supabase";

export interface LeaderboardPlayer {
  username: string;
  rp: number;
  position: number;
}

export interface PersonalRanking {
  position: number;
  rp: number;
  protected_floor: number | null;
}

export interface LeaderboardSnapshot {
  players: LeaderboardPlayer[];
  personal: PersonalRanking | null;
}

export async function getLeaderboard(): Promise<LeaderboardSnapshot> {
  const { data, error } = await requireSupabase().rpc("ranked_leaderboard");
  if (error || !data || !Array.isArray(data.players)) {
    throw new Error("Unable to load the leaderboard. Check your connection and try again.");
  }
  return data as LeaderboardSnapshot;
}
