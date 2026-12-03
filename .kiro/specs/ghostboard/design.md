# Design: GhostBoard

## 数据模型（SQLite）
- `users`：id, username（唯一，不区分大小写）, password_hash, role（user/moderator/admin）, must_change_password, created_at
- `boards`：id, slug（唯一）, name, description, created_at
- `posts`：id, board_id, author_id, title, body, is_pinned, is_hidden, is_featured, created_at, updated_at, last_activity_at
- `replies`：id, post_id, author_id, parent_reply_id（可空）, body, created_at
- `reports`：id, post_id, reporter_id（可空，系统自动过滤产生的举报为空）, reason, status（open/resolved）, created_at
- 补充表（spec 要求但未列出）：`sessions`（服务端会话，存令牌的 SHA-256）、`mod_log`（操作日志：actor_id, action, post_id, detail, created_at）
- 约束：软删除（is_hidden），不物理删除；`PRAGMA foreign_keys = ON`。

## 模块划分
- `src/lib/db.ts` 连接单例 + 建表 + 首次启动自动种子；路径由 `GHOSTBOARD_DB` 配置（默认 `./data/ghostboard.db`，`:memory:` 用于测试）。
- `src/lib/seed.ts` 种子数据（5 个版块、3 个账号、每版块 2–3 帖）。
- `src/lib/auth.ts` 注册/登录/会话/改密（纯函数，接收 db，便于测试）。
- `src/lib/session.ts` 读取 cookie 得到当前用户（Next 专用）。
- `src/lib/posts.ts` 版块、帖子、回复树、搜索。
- `src/lib/mod.ts` 举报、隐藏、置顶、加精、日志。
- `src/lib/filter.ts` 关键词过滤（发帖钩子）。
- `src/lib/http.ts` 同源检查（CSRF）、JSON 响应、zod 校验辅助。

## 页面（App Router）
`/` 首页，`/b/[slug]` 版块，`/p/[id]` 帖子详情，`/new?board=` 发帖，`/login`，`/register`，`/search?q=`，`/mod` 版主后台，`/account/password` 改密。
页面（服务端组件）直接调用 lib；表单通过客户端组件 POST 到 API。

## API（JSON）
- `POST /api/auth/register|login|logout|password`
- `GET /api/boards`
- `GET|POST /api/posts`，`POST /api/replies`
- `POST /api/reports`
- `POST /api/mod/posts/[id]`（body: `{action: hide|unhide|pin|unpin|feature|unfeature}`），`POST /api/mod/reports/[id]`（resolve）

## 回复嵌套规则
数据库存真实父回复。显示时：深度 1、2 缩进显示；深度 >2 的回复按深度 2 平铺，并标注“回复 @父作者”。

## 安全
- 所有 SQL 使用预编译参数；LIKE 通配符转义。
- 写接口用 zod 校验，失败返回 400。
- 状态变更请求检查 Origin 与 Host 一致。
- 用户文本一律按纯文本渲染（React 默认转义）。
- 版主权限在服务端按 role 校验；注册接口永远只创建 `user`。
- 登录失败信息不区分“用户不存在”和“密码错误”。

## Hooks
- `on-post-create`：作为应用代码实现（`filter.ts`）。发帖后命中关键词表则自动生成一条系统举报（帖子标“待审核”），并在响应里提示作者。
- `on-file-save`：Kiro 钩子 `.kiro/hooks/typecheck-on-save.json`，保存 ts/tsx 后运行 `npm run typecheck`。

## 视觉
背景 #0a0f0a，文字 #33ff66，强调 #ffb000，边框 #1d3a24，JetBrains Mono / 系统等宽字体兜底；扫描线覆盖层（pointer-events: none）；闪烁光标，`prefers-reduced-motion` 下关闭动画。

## 已知风险
- **Vercel 与 SQLite**：Vercel 函数文件系统是临时且基本只读的，`better-sqlite3` 文件库部署后不会持久保存数据（每次冷启动会重新种子）。可用于演示，不适合真实使用。真实部署建议换成 Turso/libSQL 或 Vercel Postgres，或把应用放到带持久磁盘的主机（Fly.io、Railway、自有服务器）。
- 演示密码 `demo1234` 为公开信息，生产环境必须在种子后改掉。

## 测试
Vitest，内存数据库，覆盖 auth / posts / mod / search / filter 的核心逻辑，以及 API 路由的 happy path（直接调用 route handler）。
