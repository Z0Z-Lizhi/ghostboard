import Link from "next/link";
import { fmtTime, postNo } from "@/lib/format";
import type { PostRow } from "@/lib/posts";

/** BBS directory line: [001] Title ..... author  replies  time */
export default function PostRows({ posts, showBoard = false }: { posts: PostRow[]; showBoard?: boolean }) {
  if (posts.length === 0) return <p className="dim">-- 没有帖子 / NO MESSAGES --</p>;
  return (
    <ul className="space-y-1">
      {posts.map((p) => (
        <li key={p.id} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 py-1 border-b border-term-line sm:border-0">
          <span className="dim shrink-0">{postNo(p.id)}</span>
          <span className="min-w-0 sm:flex-initial break-words">
            {p.is_pinned ? <span className="amber">[置顶] </span> : null}
            {p.is_featured ? <span className="amber">[精] </span> : null}
            {p.is_hidden ? <span className="amber">[已隐藏] </span> : null}
            {p.pending ? <span className="amber">[待审核] </span> : null}
            <Link href={`/p/${p.id}`}>{p.title}</Link>
            {showBoard && <span className="dim"> @{p.board_name}</span>}
          </span>
          {/* Dot leader fills the gap between title and meta; excess dots are clipped. */}
          <span className="hidden sm:block dim flex-1 min-w-[3ch] overflow-hidden whitespace-nowrap select-none" aria-hidden>
            {".".repeat(300)}
          </span>
          <span className="shrink-0 text-sm sm:text-base">
            <span className="dim">by </span>{p.author}
            <span className="dim"> | 回复 </span>{p.reply_count}
            <span className="dim"> | </span>{fmtTime(p.last_activity_at)}
          </span>
        </li>
      ))}
    </ul>
  );
}
