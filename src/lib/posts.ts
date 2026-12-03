import { z } from "zod";
import { AppError } from "./auth";
import type { Db } from "./db";
import { matchKeyword } from "./filter";

export const PAGE_SIZE = 20;
export const MAX_REPLY_DEPTH = 2;

export const postSchema = z.object({
  board: z.string().min(1).max(40),
  title: z.string().trim().min(1, "标题不能为空").max(100, "标题最多 100 字"),
  body: z.string().trim().min(1, "正文不能为空").max(5000, "正文最多 5000 字"),
});
export const replySchema = z.object({
  postId: z.number().int().positive(),
  parentReplyId: z.number().int().positive().nullable().optional(),
  body: z.string().trim().min(1, "回复不能为空").max(5000, "回复最多 5000 字"),
});

export interface BoardRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  post_count: number;
  last_post_at: string | null;
}
export interface PostRow {
  id: number;
  board_id: number;
  board_slug: string;
  board_name: string;
  author: string;
  title: string;
  body: string;
  is_pinned: number;
  is_hidden: number;
  is_featured: number;
  pending: number;
  reply_count: number;
  created_at: string;
  last_activity_at: string;
}
export interface ReplyNode {
  id: number;
  author: string;
  body: string;
  created_at: string;
  parent_reply_id: number | null;
  depth: number; // display depth: 1..MAX_REPLY_DEPTH
  replyTo: string | null; // set when a deeper reply was flattened
}
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export function listBoards(db: Db): BoardRow[] {
  return db
    .prepare(
      `SELECT b.id, b.slug, b.name, b.description,
              COUNT(p.id) AS post_count, MAX(p.created_at) AS last_post_at
       FROM boards b LEFT JOIN posts p ON p.board_id = b.id AND p.is_hidden = 0
       GROUP BY b.id ORDER BY b.id`,
    )
    .all() as BoardRow[];
}

export function getBoard(db: Db, slug: string) {
  return db.prepare("SELECT id, slug, name, description FROM boards WHERE slug = ?").get(slug) as
    | { id: number; slug: string; name: string; description: string }
    | undefined;
}

const POST_SELECT = `
  SELECT p.id, p.board_id, b.slug AS board_slug, b.name AS board_name, u.username AS author,
         p.title, p.body, p.is_pinned, p.is_hidden, p.is_featured,
         EXISTS (SELECT 1 FROM reports r WHERE r.post_id = p.id AND r.status = 'open') AS pending,
         (SELECT COUNT(*) FROM replies c WHERE c.post_id = p.id) AS reply_count,
         p.created_at, p.last_activity_at
  FROM posts p JOIN boards b ON b.id = p.board_id JOIN users u ON u.id = p.author_id`;

function clampPage(page: number | undefined): number {
  return Number.isFinite(page) && page! >= 1 ? Math.floor(page!) : 1;
}

export function listPosts(db: Db, boardId: number, opts: { includeHidden?: boolean; page?: number } = {}): Page<PostRow> {
  const page = clampPage(opts.page);
  const hidden = opts.includeHidden ? "" : "AND p.is_hidden = 0";
  const { n } = db
    .prepare(`SELECT COUNT(*) AS n FROM posts p WHERE p.board_id = ? ${hidden}`)
    .get(boardId) as { n: number };
  const items = db
    .prepare(
      `${POST_SELECT} WHERE p.board_id = ? ${hidden}
       ORDER BY (p.is_pinned OR p.is_featured) DESC, p.is_pinned DESC, p.last_activity_at DESC, p.id DESC
       LIMIT ? OFFSET ?`,
    )
    .all(boardId, PAGE_SIZE, (page - 1) * PAGE_SIZE) as PostRow[];
  return { items, total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export function getPost(db: Db, id: number, viewerIsMod = false): PostRow | null {
  const row = db.prepare(`${POST_SELECT} WHERE p.id = ?`).get(id) as PostRow | undefined;
  if (!row || (row.is_hidden && !viewerIsMod)) return null;
  return row;
}

export function createPost(db: Db, authorId: number, input: unknown): { id: number; flagged: boolean } {
  const { board, title, body } = postSchema.parse(input);
  const b = getBoard(db, board);
  if (!b) throw new AppError(404, "版块不存在");
  const tx = db.transaction(() => {
    const r = db
      .prepare("INSERT INTO posts (board_id, author_id, title, body) VALUES (?, ?, ?, ?)")
      .run(b.id, authorId, title, body);
    const id = Number(r.lastInsertRowid);
    const hit = matchKeyword(title, body);
    if (hit) {
      db.prepare("INSERT INTO reports (post_id, reporter_id, reason) VALUES (?, NULL, ?)").run(
        id,
        `自动过滤：命中关键词“${hit}”`,
      );
    }
    return { id, flagged: !!hit };
  });
  return tx();
}

export function createReply(db: Db, authorId: number, input: unknown, viewerIsMod = false): { id: number } {
  const { postId, parentReplyId, body } = replySchema.parse(input);
  const post = getPost(db, postId, viewerIsMod);
  if (!post) throw new AppError(404, "帖子不存在");
  if (parentReplyId) {
    const parent = db.prepare("SELECT post_id FROM replies WHERE id = ?").get(parentReplyId) as
      | { post_id: number }
      | undefined;
    if (!parent || parent.post_id !== postId) throw new AppError(400, "被回复的评论不存在");
  }
  const tx = db.transaction(() => {
    const r = db
      .prepare("INSERT INTO replies (post_id, author_id, parent_reply_id, body) VALUES (?, ?, ?, ?)")
      .run(postId, authorId, parentReplyId ?? null, body);
    db.prepare("UPDATE posts SET last_activity_at = strftime('%Y-%m-%d %H:%M:%f','now') WHERE id = ?").run(postId);
    return { id: Number(r.lastInsertRowid) };
  });
  return tx();
}

/** Replies in display order. Nesting is shown to 2 levels; deeper replies are flattened with "replyTo". */
export function getReplyTree(db: Db, postId: number): ReplyNode[] {
  const rows = db
    .prepare(
      `SELECT r.id, u.username AS author, r.body, r.created_at, r.parent_reply_id
       FROM replies r JOIN users u ON u.id = r.author_id
       WHERE r.post_id = ? ORDER BY r.created_at, r.id`,
    )
    .all(postId) as Omit<ReplyNode, "depth" | "replyTo">[];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const children = new Map<number | null, typeof rows>();
  for (const r of rows) {
    const key = r.parent_reply_id && byId.has(r.parent_reply_id) ? r.parent_reply_id : null;
    children.set(key, [...(children.get(key) ?? []), r]);
  }
  const out: ReplyNode[] = [];
  const walk = (parent: number | null, trueDepth: number) => {
    for (const r of children.get(parent) ?? []) {
      const parentAuthor = parent ? byId.get(parent)!.author : null;
      out.push({
        ...r,
        depth: Math.min(trueDepth, MAX_REPLY_DEPTH),
        replyTo: trueDepth > MAX_REPLY_DEPTH ? parentAuthor : null,
      });
      walk(r.id, trueDepth + 1);
    }
  };
  walk(null, 1);
  return out;
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Title/body search. Every whitespace-separated term must match; title hits rank first. */
export function searchPosts(db: Db, q: string, opts: { includeHidden?: boolean; page?: number } = {}): Page<PostRow> {
  const terms = q.trim().split(/\s+/).filter(Boolean).slice(0, 6).map((t) => t.slice(0, 50));
  const page = clampPage(opts.page);
  if (terms.length === 0) return { items: [], total: 0, page: 1, pages: 1 };
  const hidden = opts.includeHidden ? "" : "AND p.is_hidden = 0";
  const where = terms.map(() => "(p.title LIKE ? ESCAPE '\\' OR p.body LIKE ? ESCAPE '\\')").join(" AND ");
  const params: string[] = terms.flatMap((t) => [`%${escapeLike(t)}%`, `%${escapeLike(t)}%`]);
  const titleScore = terms.map(() => "(p.title LIKE ? ESCAPE '\\')").join(" + ");
  const titleParams = terms.map((t) => `%${escapeLike(t)}%`);

  const { n } = db.prepare(`SELECT COUNT(*) AS n FROM posts p WHERE ${where} ${hidden}`).get(...params) as {
    n: number;
  };
  const items = db
    .prepare(
      `${POST_SELECT} WHERE ${where} ${hidden}
       ORDER BY (${titleScore}) DESC, p.last_activity_at DESC LIMIT ? OFFSET ?`,
    )
    .all(...params, ...titleParams, PAGE_SIZE, (page - 1) * PAGE_SIZE) as PostRow[];
  return { items, total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}
