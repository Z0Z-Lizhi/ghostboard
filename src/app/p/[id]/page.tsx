import Link from "next/link";
import { notFound } from "next/navigation";
import ModButtons from "@/components/ModButtons";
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
      <p className="text-sm dim">
        <Link href="/">首页</Link> / <Link href={`/b/${post.board_slug}`}>{post.board_name}</Link>
      </p>
      <header>
        <h1 className="break-words">
          <span className="dim">{postNo(post.id)}</span>{" "}
          {post.is_pinned ? <span className="amber">[置顶] </span> : null}
          {post.is_featured ? <span className="amber">[精] </span> : null}
          {post.is_hidden ? <span className="amber">[已隐藏] </span> : null}
          {post.pending ? <span className="amber">[待审核] </span> : null}
          <span className="amber">{post.title}</span>
        </h1>
        <p className="text-sm dim">by {post.author} | {fmtTime(post.created_at)}</p>
      </header>
      {/* User text is rendered as plain text: React escapes it, whitespace is preserved. */}
      <div className="whitespace-pre-wrap break-words border-l-2 border-term-line pl-3">{post.body}</div>

      <div className="flex flex-wrap gap-3 items-center">
        {user ? <ReportButton postId={post.id} /> : <Link href={loginHref}>[登录后可举报]</Link>}
        {mod && (
          <ModButtons
            postId={post.id}
            state={{ hidden: !!post.is_hidden, pinned: !!post.is_pinned, featured: !!post.is_featured }}
          />
        )}
      </div>

      <hr className="rule" />
      <section aria-labelledby="replies" className="space-y-3">
        <h2 id="replies" className="amber">== 回复 REPLIES ({replies.length}) ==</h2>
        {replies.length === 0 && <p className="dim">-- 暂无回复 --</p>}
        {replies.map((r) => (
          <div
            key={r.id}
            className={`border-l border-term-line pl-3 ${r.depth === 2 ? "ml-4 sm:ml-8" : ""}`}
          >
            <p className="text-sm dim">
              {r.author} | {fmtTime(r.created_at)}
              {r.replyTo && <span className="amber"> | 回复 @{r.replyTo}</span>}
            </p>
            <div className="whitespace-pre-wrap break-words">{r.body}</div>
            <div className="mt-1">
              {user ? (
                <ReplyForm postId={post.id} parentReplyId={r.id} label={`回复 @${r.author}`} compact />
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="new-reply">
        <h2 id="new-reply" className="amber mb-1">== 发表回复 ==</h2>
        {user ? <ReplyForm postId={post.id} /> : <Link href={loginHref}>[ 登录后回复 ]</Link>}
      </section>
    </article>
  );
}
