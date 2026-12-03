import Link from "next/link";

export default function Pager({ base, page, pages }: { base: string; page: number; pages: number }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <nav className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-dashed border-term-line t-meta" aria-label="分页">
      {page > 1 && <Link href={href(page - 1)}>&lt; 上一页</Link>}
      <span className="dim">
        {page}/{pages}
      </span>
      {page < pages && <Link href={href(page + 1)}>下一页 &gt;</Link>}
    </nav>
  );
}
