import Link from "next/link";
import { notFound } from "next/navigation";
import Panel from "@/components/Panel";
import PostForm from "@/components/PostForm";
import { getDb } from "@/lib/db";
import { getBoard } from "@/lib/posts";
import { requireUserPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function NewPostPage({ searchParams }: { searchParams: { board?: string } }) {
  const slug = searchParams.board ?? "";
  requireUserPage(`/new?board=${encodeURIComponent(slug)}`);
  const board = getBoard(getDb(), slug);
  if (!board) notFound();
  return (
    <div className="space-y-4">
      <p className="t-meta">
        <Link href="/">首页</Link> / <Link href={`/b/${board.slug}`}>{board.name}</Link> / 发帖
      </p>
      <Panel title={`发帖 NEW POST @ ${board.name}`} level={1} id="new-post">
        <PostForm board={board.slug} />
      </Panel>
    </div>
  );
}
