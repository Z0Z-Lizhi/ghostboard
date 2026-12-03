import { cookies } from "next/headers";
import { SESSION_COOKIE, createSession, login } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { cookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  return handle(req, (body) => {
    const db = getDb();
    const user = login(db, body);
    const { token, expires } = createSession(db, user.id);
    cookies().set(SESSION_COOKIE, token, cookieOptions(expires));
    return json({
      user: { id: user.id, username: user.username, role: user.role },
      mustChangePassword: !!user.must_change_password,
    });
  });
}
