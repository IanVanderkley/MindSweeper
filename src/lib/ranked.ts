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

// Use database functions through Supabase RPC calls to retrieve
// authoritative Ranked progress rather than maintaining RP locally.
export async function getRankedSummary(): Promise<RankedSummary> {
  const { data, error } = await requireSupabase().rpc(
    "ranked_summary",
  );

  if (error || !data) {
    throw new Error(
      "Unable to load your Ranked progress. Try again.",
    );
  }

  return data as RankedSummary;
}

// The backend creates the match ID and prevents a player from
// starting another Ranked match while one remains unfinished.
export async function startRankedMatch(): Promise<string> {
  const { data, error } = await requireSupabase().rpc(
    "ranked_start",
  );

  // PostgreSQL error 55000 is used by the Ranked database function
  // to indicate that an unfinished match already exists.
  if (error?.code === "55000") {
    throw new Error(
      "An unfinished Ranked match already exists. Refresh the lobby to continue.",
    );
  }

  if (error || typeof data !== "string") {
    throw new Error(
      "Unable to start a Ranked match. Try again.",
    );
  }

  return data;
}

// The client reports the match outcome, but the backend calculates
// RP changes, updates placement progress and applies demotion protection.
// This prevents the client from directly choosing its rating changes,
// although it does not independently verify every gameplay action.
export async function settleRankedMatch(
  matchId: string,
  outcome: RankedOutcome,
): Promise<RankedReceipt> {
  const { data, error } = await requireSupabase().rpc(
    "ranked_settle",
    {
      p_match_id: matchId,
      p_outcome: outcome,
    },
  );

  if (error || !data) {
    throw new Error(
      "Unable to save the match result. Try again.",
    );
  }

  // Return the backend's settlement receipt so the results screen
  // displays the recorded outcome and progression changes.
  return data as RankedReceipt;
}
