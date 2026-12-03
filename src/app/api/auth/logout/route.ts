import { cookies } from "next/headers";
import { SESSION_COOKIE, destroySession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";

export async function POST(req: Request) {
  return handle(req, () => {
    destroySession(getDb(), cookies().get(SESSION_COOKIE)?.value);
    cookies().delete(SESSION_COOKIE);
    return json({ ok: true });
  });
}
