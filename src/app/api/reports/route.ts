import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { reportPost } from "@/lib/mod";
import { requireUserApi } from "@/lib/session";

export async function POST(req: Request) {
  return handle(req, (body) => {
    const user = requireUserApi();
    return json(reportPost(getDb(), user.id, body), 201);
  });
}
