import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppError, SESSION_COOKIE, getUserBySession, isModerator, type User } from "./auth";
import { getDb } from "./db";

export function currentUser(): User | null {
  return getUserBySession(getDb(), cookies().get(SESSION_COOKIE)?.value);
}

export function requireUserPage(next: string): User {
  const u = currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

export function requireUserApi(): User {
  const u = currentUser();
  if (!u) throw new AppError(401, "请先登录");
  return u;
}

export function requireModApi(): User {
  const u = requireUserApi();
  if (!isModerator(u)) throw new AppError(403, "需要版主权限");
  return u;
}

export const cookieOptions = (expires: Date) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  expires,
});
