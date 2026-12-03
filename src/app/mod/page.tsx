import Link from "next/link";
import ModButtons from "@/components/ModButtons";
import ResolveButton from "@/components/ResolveButton";
import { isModerator } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { fmtTime } from "@/lib/format";
import { listHiddenPosts, listLog, listOpenReports } from "@/lib/mod";
import { requireUserPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function ModPage() {
  const user = requireUserPage("/mod");
  if (!isModerator(user)) {
    return <p className="amber" role="alert">403 ACCESS DENIED：需要版主权限。</p>;
  }
  const db = getDb();
  const reports = listOpenReports(db);
  const hidden = listHiddenPosts(db);
  const log = listLog(db);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="amber mb-2">== 待处理举报 ({reports.length}) ==</h1>
        {reports.length === 0 && <p className="dim">-- 没有待处理举报 --</p>}
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r.id} className="border border-term-line p-2 space-y-1">
              <p>
                <Link href={`/p/${r.post_id}`}>{r.post_title}</Link>
                {r.post_hidden ? <span className="amber"> [已隐藏]</span> : null}
              </p>
              <p className="text-sm dim">
                举报人 {r.reporter ?? "系统过滤"} | {fmtTime(r.created_at)}
              </p>
              <p className="break-words">原因：{r.reason}</p>
              <div className="flex flex-wrap gap-2">
                <ModButtons postId={r.post_id} state={{ hidden: !!r.post_hidden, pinned: false, featured: false }} only={["hide", "unhide"]} />
                <ResolveButton reportId={r.id} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="amber mb-2">== 已隐藏帖子 ({hidden.length}) ==</h2>
        {hidden.length === 0 && <p className="dim">-- 无 --</p>}
        <ul className="space-y-2">
          {hidden.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2">
              <Link href={`/p/${p.id}`}>{p.title}</Link>
              <ModButtons postId={p.id} state={{ hidden: true, pinned: false, featured: false }} only={["unhide"]} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="amber mb-2">== 操作日志 LOG ==</h2>
        {log.length === 0 && <p className="dim">-- 无 --</p>}
        <ul className="text-sm space-y-1">
          {log.map((l) => (
            <li key={l.id} className="break-words">
              <span className="dim">{fmtTime(l.created_at)}</span> {l.actor} <span className="amber">{l.action}</span>
              {l.post_id ? <> <Link href={`/p/${l.post_id}`}>#{l.post_id}</Link></> : null}
              {l.detail ? <span className="dim"> {l.detail}</span> : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
