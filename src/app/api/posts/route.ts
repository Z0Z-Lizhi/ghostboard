import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handle, json } from "@/lib/http";
import { createPost, getBoard, listPosts } from "@/lib/posts";
import { currentUser, requireUserApi } from "@/lib/session";

export function GET(req: Request) {
  const url = new URL(req.url);
  const db = getDb();
  const board = getBoard(db, url.searchParams.get("board") ?? "");
  if (!board) return json({ error: "版块不存在" }, 404);
  const page = listPosts(db, board.id, {
    page: Number(url.searchParams.get("page") ?? 1),
    includeHidden: isModerator(currentUser()),
  });
  return json(page);
}

export async function POST(req: Request) {
  return handle(req, (body) => {
    const user = requireUserApi();
    const { id, flagged } = createPost(getDb(), user.id, body);
    return json({ id, flagged, notice: flagged ? "你的帖子命中了关键词过滤，已标记为待审核。" : null }, 201);
  });
}
