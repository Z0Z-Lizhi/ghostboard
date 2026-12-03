import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import type { Db } from "./db";
import { BCRYPT_COST } from "./seed";

export type Role = "user" | "moderator" | "admin";
export interface User {
  id: number;
  username: string;
  role: Role;
  must_change_password: number;
}

export const SESSION_COOKIE = "gb_session";
export const SESSION_DAYS = 7;

const passwordSchema = z
  .string()
  .min(8, "密码至少 8 位")
  .refine((p) => Buffer.byteLength(p) <= 72, "密码过长（最多 72 字节）");

export const registerSchema = z.object({
  username: z.string().regex(/^[A-Za-z0-9_]{3,20}$/, "用户名需为 3–20 位字母、数字或下划线"),
  password: passwordSchema,
});
export const loginSchema = z.object({ username: z.string().min(1).max(40), password: z.string().min(1).max(200) });
export const changePasswordSchema = z.object({ current: z.string().min(1).max(200), next: passwordSchema });

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
// Hash used to keep login timing similar when the username does not exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_COST);

export function isModerator(u: Pick<User, "role"> | null | undefined): boolean {
  return !!u && (u.role === "moderator" || u.role === "admin");
}

export function createSession(db: Db, userId: number): { token: string; expires: Date } {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    sha256(token),
    userId,
    expires.toISOString(),
  );
  return { token, expires };
}

export function getUserBySession(db: Db, token: string | undefined): User | null {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.role, u.must_change_password, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
    )
    .get(sha256(token)) as (User & { expires_at: string }) | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
    return null;
  }
  const { expires_at: _e, ...user } = row;
  return user;
}

export function destroySession(db: Db, token: string | undefined): void {
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
}

/** Registration always creates a plain `user`. Moderators are assigned in seed data / the database. */
export function register(db: Db, input: unknown): User {
  const { username, password } = registerSchema.parse(input);
  const hash = bcrypt.hashSync(password, BCRYPT_COST);
  try {
    const r = db.prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'user')").run(username, hash);
    return { id: Number(r.lastInsertRowid), username, role: "user", must_change_password: 0 };
  } catch (e) {
    if ((e as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE") throw new AppError(409, "用户名已被占用");
    throw e;
  }
}

export function login(db: Db, input: unknown): User {
  const { username, password } = loginSchema.parse(input);
  const row = db
    .prepare("SELECT id, username, role, must_change_password, password_hash FROM users WHERE username = ?")
    .get(username) as (User & { password_hash: string }) | undefined;
  const ok = bcrypt.compareSync(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) throw new AppError(401, "用户名或密码错误");
  const { password_hash: _p, ...user } = row;
  return user;
}

export function changePassword(db: Db, userId: number, input: unknown): void {
  const { current, next } = changePasswordSchema.parse(input);
  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as
    | { password_hash: string }
    | undefined;
  if (!row || !bcrypt.compareSync(current, row.password_hash)) throw new AppError(401, "当前密码错误");
  db.prepare("UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?").run(
    bcrypt.hashSync(next, BCRYPT_COST),
    userId,
  );
}
