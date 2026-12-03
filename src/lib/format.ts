/** SQLite stores UTC as "YYYY-MM-DD HH:MM:SS[.fff]". Show it in campus time (Asia/Shanghai). */
export function fmtTime(s: string | null | undefined): string {
  if (!s) return "--";
  const d = new Date(s.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return "--";
  const p = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("month")}-${g("day")} ${g("hour")}:${g("minute")}`;
}

export const postNo = (id: number) => `[${String(id).padStart(3, "0")}]`;

/** Only allow same-site relative redirects. */
export function safeNext(next: string | undefined | null, fallback = "/"): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}
