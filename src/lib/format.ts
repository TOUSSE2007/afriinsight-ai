export function fmtMoney(n: number) {
  // Deterministic US formatting — avoids hydration mismatch (French uses spaces)
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}
export function fmtDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
