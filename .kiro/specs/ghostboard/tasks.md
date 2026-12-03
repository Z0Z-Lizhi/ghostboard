# Tasks: GhostBoard

- [x] 1. 初始化：Next.js 14 + TypeScript + Tailwind + App Router，装 better-sqlite3、bcryptjs、zod、vitest；建 `.kiro` 目录与 typecheck 钩子。
- [x] 2. 数据库：建表 SQL + 种子数据（5 个版块、3 个演示账号、示例帖子），`npm run db:seed` 一键跑通。
- [x] 3. 认证：注册/登录/登出/改密 API + 服务端 session（httpOnly cookie），页面顶部显示用户名。
- [x] 4. 首页 + 版块列表页（R1），终端风格骨架。
- [x] 5. 发帖 + 帖子详情 + 回帖（2 层嵌套）（R2）。
- [x] 6. 搜索页（R5）。
- [x] 7. 举报 + 版主后台（隐藏/置顶/加精/操作日志）（R4）+ 关键词过滤。
- [x] 8. 视觉收尾：状态栏、扫描线、移动端适配；跑通全部测试、typecheck、lint、build。
- [ ] 9. 部署：README（演示账号、一键启动）已完成 ✅；已在 Vercel 模式（`VERCEL=1`、只读项目目录）下本地验证通过 ✅；实际部署需用户在自己的 Vercel 账号操作，见 design.md 已知风险。
- [ ] 10. 演示视频与 Devpost 提交。脚本 `docs/demo-script.md` 与提交文案 `docs/devpost.md` 已准备 ✅；录制、上传 YouTube、提交 Devpost 需用户操作。
