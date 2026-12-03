import Link from "next/link";
import ModButtons from "@/components/ModButtons";
import Panel from "@/components/Panel";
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
    return (
      <Panel title="403 ACCESS DENIED" level={1} id="denied" tone="amber">
        <p className="amber" role="alert">
          403 ACCESS DENIED：需要版主权限。
        </p>
      </Panel>
    );
  }
  const db = getDb();
  const reports = listOpenReports(db);
  const hidden = listHiddenPosts(db);
  const log = listLog(db);

  return (
    <div className="space-y-4">
      <p className="t-meta">SYSOP CONSOLE · 版主后台</p>
      <Panel title="待处理举报 REPORTS" level={1} id="reports" tone="amber" extra={`${reports.length} 条`}>
        {reports.length === 0 && <p className="empty">-- 没有待处理举报 --</p>}
        <ul className="dir-list">
          {reports.map((r) => (
            <li key={r.id} className="dir-row space-y-1 py-2">
              <p>
                <span className="dir-no">#{r.id} </span>
                <Link href={`/p/${r.post_id}`}>{r.post_title}</Link>
                {r.post_hidden ? <span className="tag"> [已隐藏]</span> : null}
              </p>
              <p className="t-meta">
                举报人 {r.reporter ?? "系统过滤"} · {fmtTime(r.created_at)}
              </p>
              <p className="t-body">原因：{r.reason}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <ModButtons
                  postId={r.post_id}
                  state={{ hidden: !!r.post_hidden, pinned: false, featured: false }}
                  only={["hide", "unhide"]}
                />
                <ResolveButton reportId={r.id} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="已隐藏帖子 HIDDEN" id="hidden" extra={`${hidden.length} 帖`}>
        {hidden.length === 0 && <p className="empty">-- 无 --</p>}
        <ul className="dir-list">
          {hidden.map((p) => (
            <li key={p.id} className="dir-row flex flex-wrap items-center gap-2">
              <span className="dir-no">#{p.id}</span>
              <Link href={`/p/${p.id}`}>{p.title}</Link>
              <ModButtons postId={p.id} state={{ hidden: true, pinned: false, featured: false }} only={["unhide"]} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="操作日志 LOG" id="log">
        {log.length === 0 && <p className="empty">-- 无 --</p>}
        <ul className="dir-list">
          {log.map((l) => (
            <li key={l.id} className="log-line">
              <span className="dim">{fmtTime(l.created_at)}</span> {l.actor} <span className="amber">{l.action}</span>
              {l.post_id ? (
                <>
                  {" "}
                  <Link href={`/p/${l.post_id}`}>#{l.post_id}</Link>
                </>
              ) : null}
              {l.detail ? <span className="dim"> {l.detail}</span> : null}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
