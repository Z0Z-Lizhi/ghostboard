import Pager from "@/components/Pager";
import PostRows from "@/components/PostRows";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { searchPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function SearchPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  const q = (searchParams.q ?? "").slice(0, 100);
  const result = searchPosts(getDb(), q, { page: Number(searchParams.page ?? 1), includeHidden: isModerator(currentUser()) });
  return (
    <div className="space-y-4">
      <h1 className="amber">== 搜索 SEARCH ==</h1>
      <form action="/search" className="flex gap-2 max-w-md">
        <input name="q" defaultValue={q} placeholder="关键词" aria-label="关键词" maxLength={100} />
        <button className="btn">[GO]</button>
      </form>
      {q.trim() ? (
        <>
          <p className="dim">&quot;{q}&quot; 共 {result.total} 条结果</p>
          <PostRows posts={result.items} showBoard />
          <Pager base={`/search?q=${encodeURIComponent(q)}`} page={result.page} pages={result.pages} />
        </>
      ) : (
        <p className="dim">输入关键词搜索标题和正文。</p>
      )}
    </div>
  );
}
