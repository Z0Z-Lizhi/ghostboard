import Link from "next/link";
import Panel from "@/components/Panel";
import PostRows from "@/components/PostRows";
import { getDb } from "@/lib/db";
import { fmtTime } from "@/lib/format";
import { listBoards, type PostRow } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default function Home() {
  const db = getDb();
  const boards = listBoards(db);
  const hot = db
    .prepare(
      `SELECT p.id, p.board_id, b.slug AS board_slug, b.name AS board_name, u.username AS author, p.title, p.body,
              p.is_pinned, p.is_hidden, p.is_featured,
              EXISTS (SELECT 1 FROM reports r WHERE r.post_id = p.id AND r.status = 'open') AS pending,
              (SELECT COUNT(*) FROM replies c WHERE c.post_id = p.id) AS reply_count,
              p.created_at, p.last_activity_at
       FROM posts p JOIN boards b ON b.id = p.board_id JOIN users u ON u.id = p.author_id
       WHERE p.is_hidden = 0 ORDER BY reply_count DESC, p.last_activity_at DESC LIMIT 5`,
    )
    .all() as PostRow[];

  return (
    <div className="space-y-6">
      <section className="t-meta space-y-0.5" aria-label="连接状态">
        <p>ATDT 1026-GHOST ... CONNECT 56000</p>
        <p className="amber cursor text-base">欢迎来到 GHOSTBOARD —— 清宜大学校园公告板</p>
      </section>

      <Panel title="版块 BOARDS" level={1} id="boards" extra={`${boards.length} 个版块`}>
        <ul className="dir-list">
          {boards.map((b, i) => (
            <li key={b.id} className="dir-row flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
              <span className="min-w-0 sm:flex-initial">
                <span className="dir-no">{String(i + 1).padStart(2, "0")}. </span>
                <Link href={`/b/${b.slug}`} className="font-bold">
                  {b.name}
                </Link>
                <span className="t-meta"> — {b.description}</span>
              </span>
              <span
                className="dir-leader hidden sm:block flex-1 min-w-[3ch] overflow-hidden whitespace-nowrap select-none"
                aria-hidden
              >
                {".".repeat(300)}
              </span>
              <span className="t-meta shrink-0">
                帖子 <span className="text-term-fg">{b.post_count}</span> | 最新 {fmtTime(b.last_post_at)}
              </span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="热门帖子 HOT" id="hot" tone="amber">
        <PostRows posts={hot} showBoard />
      </Panel>
    </div>
  );
}
