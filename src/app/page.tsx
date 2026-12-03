import Link from "next/link";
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
    <div className="space-y-8">
      <section>
        <p className="dim">ATDT 0532-GHOST ... CONNECT 56000</p>
        <p className="amber cursor">欢迎来到 GHOSTBOARD —— 青岛大学校园公告板</p>
      </section>

      <section aria-labelledby="boards">
        <h1 id="boards" className="amber mb-2">== 版块 BOARDS ==</h1>
        <ul className="space-y-2">
          {boards.map((b, i) => (
            <li key={b.id} className="border border-term-line p-2">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span className="dim">{String(i + 1).padStart(2, "0")}.</span>
                <Link href={`/b/${b.slug}`} className="font-bold">{b.name}</Link>
                <span className="dim text-sm">{b.description}</span>
              </div>
              <div className="text-sm dim mt-1">
                帖子 <span className="text-term-fg">{b.post_count}</span> | 最新 <span className="text-term-fg">{fmtTime(b.last_post_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="hot">
        <h2 id="hot" className="amber mb-2">== 热门帖子 HOT ==</h2>
        <PostRows posts={hot} showBoard />
      </section>
    </div>
  );
}
