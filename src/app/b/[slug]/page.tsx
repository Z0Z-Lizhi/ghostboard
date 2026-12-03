import Link from "next/link";
import { notFound } from "next/navigation";
import Pager from "@/components/Pager";
import PostRows from "@/components/PostRows";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getBoard, listPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function BoardPage({ params, searchParams }: { params: { slug: string }; searchParams: { page?: string } }) {
  const db = getDb();
  const board = getBoard(db, params.slug);
  if (!board) notFound();
  const user = currentUser();
  const page = listPosts(db, board.id, { page: Number(searchParams.page ?? 1), includeHidden: isModerator(user) });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="amber">== {board.name} ==</h1>
        <p className="dim text-sm">{board.description}</p>
      </div>
      <p>
        <Link href={`/new?board=${board.slug}`} className="btn inline-block">[ 发帖 NEW POST ]</Link>
      </p>
      <PostRows posts={page.items} />
      <Pager base={`/b/${board.slug}`} page={page.page} pages={page.pages} />
    </div>
  );
}
