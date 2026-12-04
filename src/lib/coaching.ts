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
export class CoachingError extends Error {
  constructor(message: string, public readonly remaining?: number, public readonly profileRequired = false) {
    super(message);
  }
}
function validRemaining(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 10;
}
async function callCoaching(body: Record<string, unknown>): Promise<CoachingResponse> {
  const { data, error } = await requireSupabase().functions.invoke("coaching", { body });
  if (error instanceof FunctionsHttpError) {
    let details;
    try { details = await error.context.json(); } catch { /* Gateway may not return JSON. */ }
    throw new CoachingError(typeof details?.error === "string" ? details.error : "Coaching is unavailable. Try again.",
      validRemaining(details?.remaining) ? details.remaining : undefined,
      error.context.status === 403 && details?.error === "Complete your player profile first.");
  }
  if (error || !data || !validRemaining(data.remaining)) {
    throw new CoachingError("Unable to connect to coaching. Check your connection and try again.");
  }
  return data;
}
export async function getCoachingAllowance(): Promise<number> {
  return (await callCoaching({ action: "status" })).remaining;
}
export async function askCoach(question: string, history: CoachingTurn[]) {
  const result = await callCoaching({ action: "ask", question, history: history.slice(-6).map((turn) => ({
    role: turn.role, content: turn.content.slice(0, turn.role === "user" ? 600 : 1800),
  })) });
  if (typeof result.answer !== "string" || !result.answer.trim()) {
    throw new CoachingError("No coaching response was returned.", result.remaining);
  }
  return { answer: result.answer, remaining: result.remaining };
}
