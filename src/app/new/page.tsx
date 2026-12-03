import { notFound } from "next/navigation";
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
      <h1 className="amber">== 发帖 @ {board.name} ==</h1>
      <PostForm board={board.slug} />
    </div>
  );
}
