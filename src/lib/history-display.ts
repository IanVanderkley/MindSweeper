// Both history screens use the same formatting for saved whole-second times
// and local completion dates. The stored date itself remains an ISO string.
export function formatHistoryTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatHistoryDate(completedAt: string): string {
  return new Date(completedAt).toLocaleDateString("en-CA", {
    year: "numeric", month: "short", day: "numeric",
  });
}
