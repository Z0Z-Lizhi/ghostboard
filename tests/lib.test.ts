import { beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { AppError, changePassword, createSession, getUserBySession, login, register, type User } from "@/lib/auth";
import { createDb, type Db } from "@/lib/db";
import { matchKeyword } from "@/lib/filter";
import { modAction, listLog, listOpenReports, reportPost } from "@/lib/mod";
import { createPost, createReply, getBoard, getPost, getReplyTree, listBoards, listPosts, searchPosts } from "@/lib/posts";
import { seedIfEmpty } from "@/lib/seed";

let db: Db;
const uid = (name: string) => (db.prepare("SELECT id FROM users WHERE username = ?").get(name) as { id: number }).id;
const asUser = (name: string): User => db.prepare("SELECT id, username, role, must_change_password FROM users WHERE username = ?").get(name) as User;

beforeEach(() => {
  db = createDb(":memory:");
  seedIfEmpty(db);
});

describe("seed", () => {
  it("creates 5 boards, 3 demo accounts and 2-3 posts per board, once", () => {
    expect(listBoards(db)).toHaveLength(5);
    for (const b of listBoards(db)) expect(b.post_count).toBeGreaterThanOrEqual(2);
    expect(db.prepare("SELECT role FROM users WHERE username='admin'").get()).toEqual({ role: "admin" });
    expect(seedIfEmpty(db)).toBe(false);
    expect(login(db, { username: "alice", password: "demo1234" }).must_change_password).toBe(1);
  });
});

describe("auth", () => {
  it("registers a plain user with a bcrypt hash", () => {
    const u = register(db, { username: "carol_1", password: "password123" });
    expect(u.role).toBe("user");
    const row = db.prepare("SELECT password_hash FROM users WHERE id=?").get(u.id) as { password_hash: string };
    expect(row.password_hash).toMatch(/^\$2[aby]\$/);
  });
  it("rejects bad usernames, short passwords, and duplicates (case-insensitive)", () => {
    expect(() => register(db, { username: "a b", password: "password123" })).toThrow(ZodError);
    expect(() => register(db, { username: "okname", password: "short" })).toThrow(ZodError);
    expect(() => register(db, { username: "ALICE", password: "password123" })).toThrow(AppError);
  });
  it("gives the same error for unknown user and wrong password", () => {
    const a = (() => { try { login(db, { username: "nobody", password: "xxxxxxxx" }); } catch (e) { return e as AppError; } })();
    const b = (() => { try { login(db, { username: "alice", password: "wrongpass" }); } catch (e) { return e as AppError; } })();
    expect(a?.message).toBe(b?.message);
    expect(a?.status).toBe(401);
  });
  it("sessions resolve to users and expire", () => {
    const { token } = createSession(db, uid("alice"));
    expect(getUserBySession(db, token)?.username).toBe("alice");
    db.prepare("UPDATE sessions SET expires_at = '2000-01-01T00:00:00.000Z'").run();
    expect(getUserBySession(db, token)).toBeNull();
    expect(getUserBySession(db, undefined)).toBeNull();
  });
  it("changes password and clears the must-change flag", () => {
    changePassword(db, uid("alice"), { current: "demo1234", next: "brand-new-pass" });
    expect(login(db, { username: "alice", password: "brand-new-pass" }).must_change_password).toBe(0);
    expect(() => changePassword(db, uid("alice"), { current: "demo1234", next: "another-pass1" })).toThrow(AppError);
  });
});

describe("posts and replies", () => {
  it("validates post input and unknown boards", () => {
    expect(() => createPost(db, uid("alice"), { board: "lounge", title: "", body: "x" })).toThrow(ZodError);
    expect(() => createPost(db, uid("alice"), { board: "lounge", title: "t".repeat(101), body: "x" })).toThrow(ZodError);
    expect(() => createPost(db, uid("alice"), { board: "lounge", title: "t", body: "x".repeat(5001) })).toThrow(ZodError);
    expect(() => createPost(db, uid("alice"), { board: "nope", title: "t", body: "x" })).toThrow(AppError);
  });
  it("lists newest activity first and bumps a post on reply", () => {
    const board = getBoard(db, "lounge")!;
    const a = createPost(db, uid("alice"), { board: "lounge", title: "first", body: "b" }).id;
    const b = createPost(db, uid("alice"), { board: "lounge", title: "second", body: "b" }).id;
    expect(listPosts(db, board.id).items[0].id).toBe(b);
    createReply(db, uid("bob"), { postId: a, body: "bump" });
    const top = listPosts(db, board.id).items[0];
    expect(top.id).toBe(a);
    expect(top.reply_count).toBe(1);
  });
  it("nests two levels and flattens deeper replies with replyTo", () => {
    const p = createPost(db, uid("alice"), { board: "lounge", title: "thread", body: "b" }).id;
    const r1 = createReply(db, uid("bob"), { postId: p, body: "L1" }).id;
    const r2 = createReply(db, uid("alice"), { postId: p, parentReplyId: r1, body: "L2" }).id;
    const r3 = createReply(db, uid("bob"), { postId: p, parentReplyId: r2, body: "L3" }).id;
    const tree = getReplyTree(db, p);
    expect(tree.map((r) => [r.body, r.depth, r.replyTo])).toEqual([
      ["L1", 1, null],
      ["L2", 2, null],
      ["L3", 2, "alice"],
    ]);
    expect(r3).toBeGreaterThan(r2);
  });
  it("rejects replies whose parent belongs to another post", () => {
    const p1 = createPost(db, uid("alice"), { board: "lounge", title: "one", body: "b" }).id;
    const p2 = createPost(db, uid("alice"), { board: "lounge", title: "two", body: "b" }).id;
    const r = createReply(db, uid("bob"), { postId: p1, body: "x" }).id;
    expect(() => createReply(db, uid("bob"), { postId: p2, parentReplyId: r, body: "y" })).toThrow(AppError);
  });
});

describe("moderation", () => {
  const mkPost = () => createPost(db, uid("alice"), { board: "lounge", title: "target", body: "body" }).id;

  it("a report marks the post pending but keeps it visible", () => {
    const id = mkPost();
    reportPost(db, uid("bob"), { postId: id, reason: "spam" });
    const post = getPost(db, id)!;
    expect(post.pending).toBe(1);
    expect(post.is_hidden).toBe(0);
    expect(() => reportPost(db, uid("bob"), { postId: id, reason: "again" })).toThrow(AppError);
  });
  it("hide removes from public lists and search, keeps it for mods, logs and resolves reports", () => {
    const id = mkPost();
    reportPost(db, uid("bob"), { postId: id, reason: "spam" });
    modAction(db, asUser("admin"), id, { action: "hide" });
    const board = getBoard(db, "lounge")!;
    expect(listPosts(db, board.id).items.find((p) => p.id === id)).toBeUndefined();
    expect(listPosts(db, board.id, { includeHidden: true }).items.find((p) => p.id === id)).toBeDefined();
    expect(getPost(db, id)).toBeNull();
    expect(getPost(db, id, true)).not.toBeNull();
    expect(searchPosts(db, "target").total).toBe(0);
    expect(listOpenReports(db)).toHaveLength(0);
    expect(listLog(db)[0]).toMatchObject({ actor: "admin", action: "hide", post_id: id });
  });
  it("pin and feature float posts to the top", () => {
    const old = mkPost();
    mkPost();
    modAction(db, asUser("admin"), old, { action: "pin" });
    expect(listPosts(db, getBoard(db, "lounge")!.id).items[0].id).toBe(old);
  });
  it("regular users cannot moderate", () => {
    const id = mkPost();
    expect(() => modAction(db, asUser("alice"), id, { action: "hide" })).toThrow(AppError);
  });
  it("registration can never create a moderator", () => {
    expect(register(db, { username: "sneaky", password: "password123" }).role).toBe("user");
  });
});

describe("search", () => {
  it("finds by title or body, ranks title hits first, and treats wildcards literally", () => {
    createPost(db, uid("alice"), { board: "lounge", title: "plain", body: "mentions pineapple here" });
    const t = createPost(db, uid("alice"), { board: "lounge", title: "pineapple deals", body: "x" }).id;
    createPost(db, uid("alice"), { board: "lounge", title: "100% sure", body: "x" });
    const r = searchPosts(db, "pineapple");
    expect(r.total).toBe(2);
    expect(r.items[0].id).toBe(t);
    expect(searchPosts(db, "%").total).toBe(1);
    expect(searchPosts(db, "' OR 1=1 --").total).toBe(0);
    expect(searchPosts(db, "   ").total).toBe(0);
  });
});

describe("keyword filter hook", () => {
  it("flags matching posts as pending without hiding them", () => {
    expect(matchKeyword("hello")).toBeNull();
    const r = createPost(db, uid("alice"), { board: "market", title: "兼职刷单日赚500", body: "x" });
    expect(r.flagged).toBe(true);
    const post = getPost(db, r.id)!;
    expect(post.pending).toBe(1);
    expect(post.is_hidden).toBe(0);
    expect(listOpenReports(db)[0].reporter).toBeNull();
  });
});
