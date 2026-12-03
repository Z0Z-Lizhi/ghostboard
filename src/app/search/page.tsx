import Pager from "@/components/Pager";
import Panel from "@/components/Panel";
import PostRows from "@/components/PostRows";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { searchPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function SearchPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  const q = (searchParams.q ?? "").slice(0, 100);
  const result = searchPosts(getDb(), q, {
    page: Number(searchParams.page ?? 1),
    includeHidden: isModerator(currentUser()),
  });
  return (
    <div className="space-y-4">
      <Panel title="搜索 SEARCH" level={1} id="search">
        <form action="/search" className="flex gap-2 max-w-md" role="search">
          <input name="q" defaultValue={q} placeholder="关键词" aria-label="关键词" maxLength={100} />
          <button className="btn">[GO]</button>
        </form>
        {!q.trim() && <p className="t-hint mt-3">输入关键词搜索标题和正文。</p>}
      </Panel>
      {q.trim() ? (
        <Panel title={`结果 RESULTS: "${q}"`} id="results" extra={`${result.total} 条`}>
          <PostRows posts={result.items} showBoard />
          <Pager base={`/search?q=${encodeURIComponent(q)}`} page={result.page} pages={result.pages} />
        </Panel>
      ) : null}
    </div>
  );
}
