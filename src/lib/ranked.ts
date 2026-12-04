import { requireSupabase } from "./supabase";

export type RankedOutcome = "won" | "lost" | "forfeit";

export interface RankedSummary {
  placements: number;
  rp: number | null;
  protected_floor: number | null;
  active_match_id: string | null;
}

export interface RankedReceipt {
  match_id: string;
  outcome: RankedOutcome;
  placements: number;
  rp: number | null;
  delta: number | null;
  protected_floor: number | null;
}

export async function getRankedSummary(): Promise<RankedSummary> {
  const { data, error } = await requireSupabase().rpc("ranked_summary");
  if (error || !data) throw new Error("Unable to load your Ranked progress. Try again.");
  return data as RankedSummary;
}

export async function startRankedMatch(): Promise<string> {
  const { data, error } = await requireSupabase().rpc("ranked_start");
  if (error?.code === "55000") throw new Error("An unfinished Ranked match already exists. Refresh the lobby to continue.");
  if (error || typeof data !== "string") throw new Error("Unable to start a Ranked match. Try again.");
  return data;
}

export async function settleRankedMatch(matchId: string, outcome: RankedOutcome): Promise<RankedReceipt> {
  const { data, error } = await requireSupabase().rpc("ranked_settle", {
    p_match_id: matchId,
    p_outcome: outcome,
  });
  if (error || !data) throw new Error("Unable to save the match result. Try again.");
  return data as RankedReceipt;
}
