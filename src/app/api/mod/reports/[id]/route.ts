import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { resolveReport } from "@/lib/mod";
import { requireModApi } from "@/lib/session";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  return handle(req, () => {
    const actor = requireModApi();
    resolveReport(getDb(), actor, Number(params.id));
    return json({ ok: true });
  });
}
