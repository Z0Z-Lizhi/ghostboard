import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Banner from "@/components/Banner";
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
            <header className="shrink-0 px-3 sm:px-6">
              <Banner />
              <div className="statusbar">
                <Link href="/">GHOSTBOARD v1.0</Link>
                <span>
                  <span className="led" aria-hidden>
                    ●
                  </span>
                  dial-up... CONNECTED 56K
                </span>
              </div>
              <nav className="navbar" aria-label="主导航">
                <Link href="/">[首页]</Link>
                <form action="/search" className="search" role="search">
                  <input name="q" placeholder="搜索 / SEARCH" aria-label="搜索" maxLength={100} />
                  <button className="btn">[GO]</button>
                </form>
                <span className="user">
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
              {user?.must_change_password ? (
                <div className="alert-bar" role="alert">
                  ! 你仍在使用演示密码。请 <Link href="/account/password">[立即修改]</Link>
                </div>
              ) : null}
            </header>
            <main className="term-main px-3 py-5 sm:px-6">{children}</main>
            <footer className="site-footer shrink-0 border-t border-term-line px-3 sm:px-6 py-3">
              <span>GHOSTBOARD · Kiroween 2026 · Resurrection</span>
              <span aria-hidden>── EOF ──</span>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
