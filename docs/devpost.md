# Devpost submission draft (Kiroween 2026 — Resurrection)

**Project name:** GhostBoard

**Tagline:** The 1990s dial-up BBS, resurrected as a campus bulletin board.

## Inspiration
Before WeChat groups, campuses ran on BBS: green text on black, threaded boards, and sysops who kept order. Students at Qingdao University now trade textbooks, split delivery orders and recruit club members across scattered chat groups that bury everything within hours. GhostBoard brings back the BBS model, with boards, threads and moderation, in a form that works on a phone.

## What it does
- Five campus boards: second-hand market, group buying, club recruiting, course discussion, and a lounge
- Threads in BBS directory-line format (`[001] title ..... author | replies | time`), sorted by latest reply, with pinned and featured posts on top
- Replies nested two levels deep; deeper replies are flattened and tagged "reply @user"
- Reporting marks a post "pending review" without hiding it; moderators hide, pin and feature posts from a mod panel with an action log
- A keyword filter runs on every new post and sends matches to the review queue automatically
- Search across titles and bodies
- Terminal UI: #0a0f0a background, phosphor green and amber text, CRT scanlines and a blinking cursor (disabled under `prefers-reduced-motion`)

## How we built it
Kiro spec-driven development: `.kiro/specs/ghostboard/` holds the requirements (EARS format), the design and the task list, and Kiro implemented the tasks in order. A Kiro hook runs `npm run typecheck` whenever a TypeScript file is saved.
Stack: Next.js 14 App Router, TypeScript, SQLite (better-sqlite3), Tailwind CSS, bcrypt, zod, Vitest.

## Challenges
- Keeping the BBS look while staying usable at 360px: directory lines collapse into stacked rows on mobile.
- Security on a small codebase: server-side sessions with hashed tokens, Origin checks on every write, parameterized SQL with escaped LIKE wildcards, and plain-text rendering of all user content.
- SQLite on serverless: Vercel only allows writes to `/tmp`, so the demo deployment resets on cold start. A persistent host or Turso fixes this for real use.

## What's next
Persistent hosting, campus email verification, and a telnet/SSH gateway so GhostBoard can be reached from a real terminal.

## Links
- Repo: https://github.com/Z0Z-Lizhi/ghostboard
- Live demo: <Vercel URL>
- Video: <YouTube URL>

## Demo accounts
`admin` (moderator), `alice`, `bob`, all with password `demo1234`
