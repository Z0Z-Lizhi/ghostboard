import { cookies } from "next/headers";
import { SESSION_COOKIE, createSession, register } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { cookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  return handle(req, (body) => {
    const db = getDb();
    const user = register(db, body);
    const { token, expires } = createSession(db, user.id);
    cookies().set(SESSION_COOKIE, token, cookieOptions(expires));
    return json({ user: { id: user.id, username: user.username, role: user.role } }, 201);
  });
}
