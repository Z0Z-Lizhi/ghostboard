import { changePassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { requireUserApi } from "@/lib/session";

export async function POST(req: Request) {
  return handle(req, (body) => {
    const user = requireUserApi();
    changePassword(getDb(), user.id, body);
    return json({ ok: true });
  });
}
