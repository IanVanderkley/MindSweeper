import { FunctionsHttpError } from "@supabase/supabase-js";
import { requireSupabase } from "./supabase";

export interface CoachingTurn {
  role: "user" | "assistant";
  content: string;
}

interface CoachingResponse {
  remaining: number;
  answer?: string;
}

// Include the remaining allowance in errors because a request may
// have been reserved before the AI provider failed to respond.
export class CoachingError extends Error {
  constructor(
    message: string,
    public readonly remaining?: number,
    public readonly profileRequired = false,
  ) {
    super(message);
  }
}

// Validate the allowance returned by the server before displaying it.
// The client does not calculate or enforce the daily request limit.
function validRemaining(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 10
  );
}

// Keep communication with the Edge Function in one service.
// The OpenAI API key and request allowance enforcement remain on the server.
async function callCoaching(
  body: Record<string, unknown>,
): Promise<CoachingResponse> {
  const { data, error } = await requireSupabase().functions.invoke(
    "coaching",
    { body },
  );

  if (error instanceof FunctionsHttpError) {
    let details;

    try {
      details = await error.context.json();
    } catch {
      // The gateway may return an error response that is not JSON.
    }

    throw new CoachingError(
      typeof details?.error === "string"
        ? details.error
        : "Coaching is unavailable. Try again.",
      validRemaining(details?.remaining)
        ? details.remaining
        : undefined,
      error.context.status === 403 &&
        details?.error === "Complete your player profile first.",
    );
  }

  if (error || !data || !validRemaining(data.remaining)) {
    throw new CoachingError(
      "Unable to connect to coaching. Check your connection and try again.",
    );
  }

  return data;
}

// Checking the allowance does not consume a coaching request.
export async function getCoachingAllowance(): Promise<number> {
  return (await callCoaching({ action: "status" })).remaining;
}

export async function askCoach(
  question: string,
  history: CoachingTurn[],
) {
  // Send only the six most recent conversation messages and limit
  // their lengths to match the Edge Function's validation rules.
  const result = await callCoaching({
    action: "ask",
    question,
    history: history.slice(-6).map((turn) => ({
      role: turn.role,
      content: turn.content.slice(
        0,
        turn.role === "user" ? 600 : 1800,
      ),
    })),
  });

  if (typeof result.answer !== "string" || !result.answer.trim()) {
    throw new CoachingError(
      "No coaching response was returned.",
      result.remaining,
    );
  }

  return {
    answer: result.answer,
    remaining: result.remaining,
  };
}
