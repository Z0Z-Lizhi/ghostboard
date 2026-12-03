import Link from "next/link";
import Panel from "@/components/Panel";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <Panel title="404 NO CARRIER" level={1} id="nf" tone="amber">
        <p className="amber">NO CARRIER</p>
        <p className="t-hint mt-1">找不到这个页面，或帖子已被隐藏。</p>
        <p className="mt-3">
          <Link href="/">[返回首页]</Link>
        </p>
      </Panel>
    </div>
  );
}
