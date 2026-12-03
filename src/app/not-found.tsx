import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-2">
      <p className="amber">404 NO CARRIER</p>
      <p className="dim">找不到这个页面，或帖子已被隐藏。</p>
      <Link href="/">[返回首页]</Link>
    </div>
  );
}
