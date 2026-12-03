import { z } from "zod";
import { AppError, isModerator, type User } from "./auth";
import type { Db } from "./db";

export const reportSchema = z.object({
  postId: z.number().int().positive(),
  reason: z.string().trim().min(1, "请填写举报原因").max(200, "举报原因最多 200 字"),
});
export const MOD_ACTIONS = ["hide", "unhide", "pin", "unpin", "feature", "unfeature"] as const;
export const modActionSchema = z.object({ action: z.enum(MOD_ACTIONS) });

const COLUMN: Record<(typeof MOD_ACTIONS)[number], [string, number]> = {
  hide: ["is_hidden", 1],
  unhide: ["is_hidden", 0],
  pin: ["is_pinned", 1],
  unpin: ["is_pinned", 0],
  feature: ["is_featured", 1],
  unfeature: ["is_featured", 0],
};

export function logAction(db: Db, actorId: number, action: string, postId: number | null, detail = ""): void {
  db.prepare("INSERT INTO mod_log (actor_id, action, post_id, detail) VALUES (?, ?, ?, ?)").run(
    actorId,
    action,
    postId,
    detail,
  );
}

/** Reports mark a post "pending review"; they never hide it. */
export function reportPost(db: Db, reporterId: number, input: unknown): { id: number } {
  const { postId, reason } = reportSchema.parse(input);
  const post = db.prepare("SELECT is_hidden FROM posts WHERE id = ?").get(postId) as { is_hidden: number } | undefined;
  if (!post || post.is_hidden) throw new AppError(404, "帖子不存在");
  const dup = db
    .prepare("SELECT id FROM reports WHERE post_id = ? AND reporter_id = ? AND status = 'open'")
    .get(postId, reporterId);
  if (dup) throw new AppError(409, "你已举报过该帖，等待版主处理");
  const r = db.prepare("INSERT INTO reports (post_id, reporter_id, reason) VALUES (?, ?, ?)").run(postId, reporterId, reason);
  return { id: Number(r.lastInsertRowid) };
}

export function modAction(db: Db, actor: User, postId: number, input: unknown): void {
  if (!isModerator(actor)) throw new AppError(403, "需要版主权限");
  const { action } = modActionSchema.parse(input);
  const exists = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
  if (!exists) throw new AppError(404, "帖子不存在");
  const [col, val] = COLUMN[action];
  db.transaction(() => {
    // `col` comes from the fixed COLUMN map above, never from user input.
    db.prepare(`UPDATE posts SET ${col} = ? WHERE id = ?`).run(val, postId);
    if (action === "hide") db.prepare("UPDATE reports SET status = 'resolved' WHERE post_id = ? AND status = 'open'").run(postId);
    logAction(db, actor.id, action, postId);
  })();
}

export function resolveReport(db: Db, actor: User, reportId: number): void {
  if (!isModerator(actor)) throw new AppError(403, "需要版主权限");
  const r = db.prepare("SELECT post_id FROM reports WHERE id = ?").get(reportId) as { post_id: number } | undefined;
  if (!r) throw new AppError(404, "举报不存在");
  db.transaction(() => {
    db.prepare("UPDATE reports SET status = 'resolved' WHERE id = ?").run(reportId);
    logAction(db, actor.id, "resolve_report", r.post_id, `report #${reportId}`);
  })();
}

export interface ReportRow {
  id: number;
  post_id: number;
  post_title: string;
  post_hidden: number;
  reporter: string | null;
  reason: string;
  created_at: string;
}

export function listOpenReports(db: Db): ReportRow[] {
  return db
    .prepare(
      `SELECT r.id, r.post_id, p.title AS post_title, p.is_hidden AS post_hidden,
              u.username AS reporter, r.reason, r.created_at
       FROM reports r JOIN posts p ON p.id = r.post_id LEFT JOIN users u ON u.id = r.reporter_id
       WHERE r.status = 'open' ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all() as ReportRow[];
}

export function listHiddenPosts(db: Db) {
  return db
    .prepare("SELECT id, title FROM posts WHERE is_hidden = 1 ORDER BY updated_at DESC, id DESC")
    .all() as { id: number; title: string }[];
}

export function listLog(db: Db, limit = 50) {
  return db
    .prepare(
      `SELECT l.id, u.username AS actor, l.action, l.post_id, l.detail, l.created_at
       FROM mod_log l JOIN users u ON u.id = l.actor_id ORDER BY l.id DESC LIMIT ?`,
    )
    .all(limit) as { id: number; actor: string; action: string; post_id: number | null; detail: string; created_at: string }[];
}
