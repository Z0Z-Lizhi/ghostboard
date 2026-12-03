import Link from "next/link";
import { fmtTime, postNo } from "@/lib/format";
import type { PostRow } from "@/lib/posts";

/** BBS directory line: [001] Title ..... author  replies  time */
export default function PostRows({ posts, showBoard = false }: { posts: PostRow[]; showBoard?: boolean }) {
  if (posts.length === 0) return <p className="empty">-- 没有帖子 / NO MESSAGES --</p>;
  return (
    <ul className="dir-list">
      {posts.map((p) => (
        <li key={p.id} className="dir-row flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
          <span className="dir-no shrink-0">{postNo(p.id)}</span>
          <span className="min-w-0 sm:flex-initial break-words">
            {p.is_pinned ? <span className="tag">[置顶] </span> : null}
            {p.is_featured ? <span className="tag">[精] </span> : null}
            {p.is_hidden ? <span className="tag">[已隐藏] </span> : null}
            {p.pending ? <span className="tag">[待审核] </span> : null}
            <Link href={`/p/${p.id}`}>{p.title}</Link>
            {showBoard && <span className="dim text-sm"> @{p.board_name}</span>}
          </span>
          {/* Dot leader fills the gap between title and meta; excess dots are clipped. */}
          <span
            className="dir-leader hidden sm:block flex-1 min-w-[3ch] overflow-hidden whitespace-nowrap select-none"
            aria-hidden
          >
            {".".repeat(300)}
          </span>
          <span className="t-meta shrink-0">
            by <span className="text-term-fg">{p.author}</span> | 回复{" "}
            <span className="text-term-fg">{p.reply_count}</span> | {fmtTime(p.last_activity_at)}
          </span>
        </li>
      ))}
    </ul>
  );
}
