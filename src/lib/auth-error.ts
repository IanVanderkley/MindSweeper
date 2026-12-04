// Keep account errors readable without exposing raw server messages.
export function getAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirm your email before signing in.";
  }
  if (message.includes("network") || message.includes("fetch")) {
    return "Check your internet connection and try again.";
  }
  if (message.includes("rate limit") || message.includes("too many")) {
    return "Too many requests. Try again later.";
  }
  if (message.includes("already registered")) {
    return "Try signing in or checking your email for confirmation.";
  }
  return "Unable to complete the request. Please try again.";
}
