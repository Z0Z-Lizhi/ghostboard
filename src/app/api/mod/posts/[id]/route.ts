import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { modAction } from "@/lib/mod";
import { requireModApi } from "@/lib/session";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  return handle(req, (body) => {
    const actor = requireModApi();
    modAction(getDb(), actor, Number(params.id), body);
    return json({ ok: true });
  });
}
