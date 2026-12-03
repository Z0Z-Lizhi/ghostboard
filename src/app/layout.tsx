import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import LogoutButton from "@/components/LogoutButton";
import { isModerator } from "@/lib/auth";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "GHOSTBOARD v1.0",
  description: "拨号 BBS 复活：青岛大学校园公告板",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const user = currentUser();
  return (
    <html lang="zh-CN">
      <body>
        <div className="scanlines" aria-hidden />
        {/* term-shell: full-viewport column. term-window: centered, responsive, flex column whose main grows. */}
        <div className="term-shell">
          <div className="term-window">
            <header className="shrink-0 border-b border-term-line px-3 py-2 sm:px-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <Link href="/" className="amber text-lg font-bold">
                  GHOSTBOARD v1.0
                </Link>
                <span className="dim text-sm">dial-up... CONNECTED 56K</span>
              </div>
              <nav className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <Link href="/">[首页]</Link>
                <form action="/search" className="flex gap-2 flex-1 min-w-[10rem] max-w-xs">
                  <input name="q" placeholder="搜索 / SEARCH" aria-label="搜索" maxLength={100} />
                  <button className="btn">[GO]</button>
                </form>
                <span className="ml-auto flex flex-wrap items-center gap-3">
                  {user ? (
                    <>
                      <span>
                        <span className="dim">USER:</span> <span className="amber">{user.username}</span>
                      </span>
                      {isModerator(user) && <Link href="/mod">[版主后台]</Link>}
                      <Link href="/account/password">[改密]</Link>
                      <LogoutButton />
                    </>
                  ) : (
                    <>
                      <Link href="/login">[登录]</Link>
                      <Link href="/register">[注册]</Link>
                    </>
                  )}
                </span>
              </nav>
            </header>
            {user?.must_change_password ? (
              <div className="shrink-0 amber px-3 sm:px-6 py-2 border-b border-term-line" role="alert">
                ! 你仍在使用演示密码。请 <Link href="/account/password">立即修改</Link>。
              </div>
            ) : null}
            <main className="term-main px-3 py-4 sm:px-6">{children}</main>
            <footer className="shrink-0 border-t border-term-line px-3 sm:px-6 py-3 dim text-xs">
              GHOSTBOARD · Kiroween 2026 · Resurrection
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
