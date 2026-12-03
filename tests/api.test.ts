import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDb, type Db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/seed";

// Route handlers use next/headers cookies() and the shared db; swap both for test doubles.
const jar = new Map<string, string>();
let db: Db;
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    set: (n: string, v: string) => void jar.set(n, v),
    delete: (n: string) => void jar.delete(n),
  }),
}));
vi.mock("@/lib/db", async (orig) => ({ ...(await orig<typeof import("@/lib/db")>()), getDb: () => db }));

import { GET as getBoards } from "@/app/api/boards/route";
import { GET as getPosts, POST as postPost } from "@/app/api/posts/route";
import { POST as postReply } from "@/app/api/replies/route";
import { POST as postReport } from "@/app/api/reports/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as password } from "@/app/api/auth/password/route";
import { POST as modPost } from "@/app/api/mod/posts/[id]/route";
import { POST as modReport } from "@/app/api/mod/reports/[id]/route";

const req = (url: string, body?: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://localhost${url}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { host: "localhost", origin: "http://localhost", "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

async function signIn(username: string, pw = "demo1234") {
  const res = await login(req("/api/auth/login", { username, password: pw }));
  expect(res.status).toBe(200);
}

beforeEach(() => {
  jar.clear();
  db = createDb(":memory:");
  seedIfEmpty(db);
});

describe("API happy paths", () => {
  it("GET /api/boards lists seeded boards", async () => {
    const body = await (await getBoards()).json();
    expect(body.boards).toHaveLength(5);
  });

  it("register, logout, login, change password", async () => {
    expect((await register(req("/api/auth/register", { username: "newbie", password: "password123" }))).status).toBe(201);
    expect(jar.has("gb_session")).toBe(true);
    await logout(req("/api/auth/logout", {}));
    expect(jar.has("gb_session")).toBe(false);
    await signIn("newbie", "password123");
    expect((await password(req("/api/auth/password", { current: "password123", next: "another-pass-9" }))).status).toBe(200);
  });

  it("post -> reply -> report -> mod hide -> list", async () => {
    await signIn("alice");
    const created = await postPost(req("/api/posts", { board: "lounge", title: "hello", body: "world" }));
    expect(created.status).toBe(201);
    const { id } = await created.json();
    expect((await postReply(req("/api/replies", { postId: id, body: "first!" }))).status).toBe(201);

    await signIn("bob");
    expect((await postReport(req("/api/reports", { postId: id, reason: "test" }))).status).toBe(201);

    await signIn("admin");
    expect((await modPost(req(`/api/mod/posts/${id}`, { action: "pin" }), { params: { id: String(id) } })).status).toBe(200);
    const reportId = (db.prepare("SELECT id FROM reports").get() as { id: number }).id;
    expect((await modReport(req(`/api/mod/reports/${reportId}`, {}), { params: { id: String(reportId) } })).status).toBe(200);
    const list = await (await getPosts(req("/api/posts?board=lounge"))).json();
    expect(list.items[0].id).toBe(id);
    expect(list.items[0].is_pinned).toBe(1);
  });
});

describe("API guards", () => {
  it("rejects anonymous writes with 401", async () => {
    expect((await postPost(req("/api/posts", { board: "lounge", title: "t", body: "b" }))).status).toBe(401);
    expect((await postReply(req("/api/replies", { postId: 1, body: "b" }))).status).toBe(401);
  });
  it("rejects cross-origin writes with 403", async () => {
    const res = await login(req("/api/auth/login", { username: "alice", password: "demo1234" }, { origin: "http://evil.example" }));
    expect(res.status).toBe(403);
  });
  it("returns 400 for invalid input", async () => {
    await signIn("alice");
    expect((await postPost(req("/api/posts", { board: "lounge", title: "", body: "b" }))).status).toBe(400);
  });
  it("returns 403 for non-moderators on mod routes", async () => {
    await signIn("alice");
    const res = await modPost(req("/api/mod/posts/1", { action: "hide" }), { params: { id: "1" } });
    expect(res.status).toBe(403);
  });
  it("login failure is a generic 401", async () => {
    const res = await login(req("/api/auth/login", { username: "alice", password: "wrong-pass" }));
    expect(res.status).toBe(401);
  });
});
