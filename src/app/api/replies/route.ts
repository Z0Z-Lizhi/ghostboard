import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { createReply } from "@/lib/posts";
import { requireUserApi } from "@/lib/session";

export async function POST(req: Request) {
  return handle(req, (body) => {
    const user = requireUserApi();
    return json(createReply(getDb(), user.id, body, isModerator(user)), 201);
  });
}
