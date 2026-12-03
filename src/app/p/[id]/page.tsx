import Link from "next/link";
import { notFound } from "next/navigation";
import ModButtons from "@/components/ModButtons";
import Panel from "@/components/Panel";
import ReplyForm from "@/components/ReplyForm";
import ReportButton from "@/components/ReportButton";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { fmtTime, postNo } from "@/lib/format";
import { getPost, getReplyTree } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function PostPage({ params }: { params: { id: string } }) {
  const db = getDb();
  const user = currentUser();
  const mod = isModerator(user);
  const id = Number(params.id);
  const post = Number.isInteger(id) ? getPost(db, id, mod) : null;
  if (!post) notFound();
  const replies = getReplyTree(db, post.id);
  const loginHref = `/login?next=${encodeURIComponent(`/p/${post.id}`)}`;

  return (
    <article className="space-y-4">
      <p className="t-meta">
        <Link href="/">首页</Link> / <Link href={`/b/${post.board_slug}`}>{post.board_name}</Link> / MSG{" "}
        {postNo(post.id)}
      </p>

      <Panel title={`MSG ${postNo(post.id)}`} id="post" extra={post.board_name}>
        <header className="mb-3">
          <h1 className="t-title">
            {post.is_pinned ? <span className="tag">[置顶] </span> : null}
            {post.is_featured ? <span className="tag">[精] </span> : null}
            {post.is_hidden ? <span className="tag">[已隐藏] </span> : null}
            {post.pending ? <span className="tag">[待审核] </span> : null}
            {post.title}
          </h1>
          <p className="t-meta mt-1">
            FROM <span className="text-term-fg">{post.author}</span> · {fmtTime(post.created_at)}
          </p>
        </header>
        <hr className="rule" />
        {/* User text is rendered as plain text: React escapes it, whitespace is preserved. */}
        <div className="t-body py-3">{post.body}</div>
        <hr className="rule" />
        <div className="flex flex-wrap gap-3 items-center pt-3">
          {user ? <ReportButton postId={post.id} /> : <Link href={loginHref}>[登录后可举报]</Link>}
          {mod && (
            <ModButtons
              postId={post.id}
              state={{ hidden: !!post.is_hidden, pinned: !!post.is_pinned, featured: !!post.is_featured }}
            />
          )}
        </div>
      </Panel>

      <Panel title={`回复 REPLIES (${replies.length})`} id="replies">
        {replies.length === 0 && <p className="empty">-- 暂无回复 --</p>}
        {replies.map((r) => (
          <div key={r.id} className={`reply ${r.depth === 2 ? "reply-nested" : ""}`}>
            <p className="t-meta">
              {r.depth === 2 && (
                <span className="reply-branch" aria-hidden>
                  └─
                </span>
              )}
              <span className="text-term-fg">{r.author}</span> · {fmtTime(r.created_at)}
              {r.replyTo && <span className="amber"> · 回复 @{r.replyTo}</span>}
            </p>
            <div className="t-body">{r.body}</div>
            <div className="mt-1">
              {user ? <ReplyForm postId={post.id} parentReplyId={r.id} label={`回复 @${r.author}`} compact /> : null}
            </div>
          </div>
        ))}
      </Panel>

      <Panel title="发表回复 REPLY" id="new-reply" tone="amber">
        {user ? <ReplyForm postId={post.id} /> : <Link href={loginHref}>[ 登录后回复 ]</Link>}
      </Panel>
    </article>
  );
}
