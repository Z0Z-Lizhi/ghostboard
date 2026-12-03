// on-post-create hook: keyword filter for spam/abuse. Matching posts are flagged for review, not blocked.
export const BLOCKED_KEYWORDS = [
  "代考",
  "代写论文",
  "刷单",
  "日结兼职",
  "博彩",
  "赌博",
  "网贷",
  "加微信领",
  "傻逼",
  "操你",
];

export function matchKeyword(...texts: string[]): string | null {
  const hay = texts.join("\n").toLowerCase();
  return BLOCKED_KEYWORDS.find((k) => hay.includes(k.toLowerCase())) ?? null;
}
