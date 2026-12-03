import Link from "next/link";
import { notFound } from "next/navigation";
import Pager from "@/components/Pager";
import Panel from "@/components/Panel";
import PostRows from "@/components/PostRows";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getBoard, listPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function BoardPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { page?: string };
}) {
  const db = getDb();
  const board = getBoard(db, params.slug);
  if (!board) notFound();
  const user = currentUser();
  const page = listPosts(db, board.id, { page: Number(searchParams.page ?? 1), includeHidden: isModerator(user) });

  return (
    <div className="space-y-4">
      <p className="t-meta">
        <Link href="/">首页</Link> / {board.name}
      </p>
      <Panel title={board.name} level={1} id="board" extra={`${page.total} 帖`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <p className="t-hint">{board.description}</p>
          <Link href={`/new?board=${board.slug}`} className="btn">
            [ 发帖 NEW POST ]
          </Link>
        </div>
        <PostRows posts={page.items} />
        <Pager base={`/b/${board.slug}`} page={page.page} pages={page.pages} />
      </Panel>
    </div>
  );
}
