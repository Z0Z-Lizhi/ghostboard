# GHOSTBOARD v1.0

> dial-up... CONNECTED 56K

GhostBoard 把 1990 年代的拨号 BBS 复活成清宜大学校园公告板：终端风格界面、版块、嵌套回帖、举报与版主审核、搜索。
Kiroween 2026 参赛作品，类别 **Resurrection**。

Spec 在 [`.kiro/specs/ghostboard/`](.kiro/specs/ghostboard/)（requirements / design / tasks），由 Kiro 按任务逐项实现。

## 一键启动

需要 Node.js 18.17+（推荐 20 或 22）。

```bash
npm install
npm run dev        # http://localhost:3000
```

首次启动会自动建表并写入种子数据。也可以手动执行 `npm run db:seed`。

## 演示账号

| 用户名 | 密码 | 角色 |
| --- | --- | --- |
| `admin` | `demo1234` | 管理员 / 版主 |
| `alice` | `demo1234` | 普通用户 |
| `bob` | `demo1234` | 普通用户 |

首次登录会跳转到改密页面，并在页面顶部提示修改演示密码。版主只能通过种子数据或数据库指定，注册接口永远只创建普通用户。

## 功能

- 5 个版块：校园二手、拼单、社团招新、课程讨论、灌水区；显示帖子数与最新时间
- BBS 目录行格式的帖子列表 `[001] 标题 ...... by 作者 | 回复 N | 时间`，按最后回复时间倒序，置顶/加精固定在顶部
- 发帖（标题 1–100 字，正文 1–5000 字）、回帖、对回复再回复（2 层缩进，更深层平铺并标注「回复 @用户名」）
- 举报：帖子标记「待审核」但不隐藏
- 版主后台 `/mod`：举报列表、隐藏/取消隐藏、置顶、加精、操作日志
- 关键词过滤（发帖钩子）：命中广告/脏话词表时自动生成系统举报，并提示作者
- 标题 + 正文搜索，标题命中优先
- 终端视觉：#0a0f0a 背景、#33ff66 绿字、#ffb000 琥珀色强调、扫描线、闪烁光标（尊重 `prefers-reduced-motion`），360px 宽度可用

## 脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 开发服务器 |
| `npm run build && npm start` | 生产构建与运行 |
| `npm test` | Vitest 单元 + API 测试（内存数据库） |
| `npm run typecheck` | TypeScript 检查 |
| `npm run lint` | ESLint |
| `npm run db:seed` | 初始化数据库与演示数据 |

数据库路径由 `GHOSTBOARD_DB` 环境变量控制，默认 `./data/ghostboard.db`。

## 安全

bcrypt 密码哈希；服务端会话（cookie 只存随机令牌，数据库存 SHA-256），`HttpOnly` + `SameSite=Lax`，生产环境加 `Secure`；写接口检查 Origin 防 CSRF；zod 校验所有输入；SQL 全部参数化；用户文本按纯文本渲染。

## 部署到 Vercel（演示用）

1. 在 Vercel 导入这个 GitHub 仓库，框架选 Next.js，其余默认即可。
2. 在 Vercel 上数据库会写到 `/tmp/ghostboard.db`。**注意：Vercel 的 `/tmp` 是临时的，冷启动或重新部署后数据会重置为种子数据，多个函数实例之间数据也不共享。** 这对录演示视频够用，不适合真实使用。
3. 长期运行请部署到有持久磁盘的主机（Fly.io、Railway、自有服务器），并设置 `GHOSTBOARD_DB` 指向持久卷；或把数据层换成 Turso/libSQL。

## Kiro

- `.kiro/specs/ghostboard/`：需求、设计、任务
- `.kiro/hooks/typecheck-on-save.json`：保存 `.ts/.tsx` 后自动运行 `npm run typecheck`
