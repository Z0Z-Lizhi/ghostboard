export const dynamic = "force-dynamic";

import { getDb } from "@/lib/db";
import { json } from "@/lib/http";
import { listBoards } from "@/lib/posts";

export function GET() {
  return json({ boards: listBoards(getDb()) });
}
