import bcrypt from "bcryptjs";
import type { Db } from "./db";

export const BCRYPT_COST = Number(process.env.BCRYPT_COST || 10);
export const DEMO_PASSWORD = "demo1234";

const BOARDS = [
  { slug: "market", name: "校园二手", description: "教材、电器、自行车，毕业清仓" },
  { slug: "carpool", name: "拼单", description: "外卖、快递、拼车、拼团" },
  { slug: "clubs", name: "社团招新", description: "社团与活动招人" },
  { slug: "courses", name: "课程讨论", description: "选课、作业、考试经验" },
  { slug: "lounge", name: "灌水区", description: "闲聊、吐槽、随便写" },
];

const POSTS: Record<string, { title: string; body: string; by: string }[]> = {
  market: [
    { title: "出高数教材（同济第七版）", body: "九成新，没写笔记，20 元，宿舍楼下自取。", by: "alice" },
    { title: "收一辆二手自行车", body: "预算 150 以内，能骑就行，最好在崂山校区交易。", by: "bob" },
    { title: "毕业清仓：台灯、风扇、收纳箱", body: "打包 50 元，周末前出完。", by: "alice" },
  ],
  carpool: [
    { title: "周五晚上拼奶茶，满 30 减 8", body: "还差 2 人，在 3 号楼门口取。", by: "bob" },
    { title: "寒假回济南拼车", body: "1 月 10 日左右出发，有意向的回帖。", by: "alice" },
  ],
  clubs: [
    { title: "摄影社招新", body: "不要求器材，手机也行。周三晚 7 点活动室见。", by: "alice" },
    { title: "编程协会：每周算法打卡", body: "刷题 + 讲题，新手友好。", by: "admin" },
    { title: "街舞社新学期招人", body: "零基础可以，每周二四练习。", by: "bob" },
  ],
  courses: [
    { title: "大学物理期末怎么复习？", body: "感觉公式太多，有没有人分享经验？", by: "bob" },
    { title: "选修课推荐：电影鉴赏 vs 心理学", body: "想拿学分又不太累，求推荐。", by: "alice" },
  ],
  lounge: [
    { title: "食堂二楼新开的麻辣烫", body: "味道还行，就是排队太久。", by: "alice" },
    { title: "欢迎来到 GHOSTBOARD", body: "拨号上网的年代回来了。守规矩，别灌太多水。", by: "admin" },
    { title: "今晚的海边日落", body: "太好看了，推荐大家去走走。", by: "bob" },
  ],
};

const REPLIES: { board: string; idx: number; by: string; body: string }[] = [
  { board: "market", idx: 0, by: "bob", body: "还在吗？我想要。" },
  { board: "courses", idx: 0, by: "alice", body: "把历年题做两遍，公式自己默写一遍。" },
  { board: "lounge", idx: 1, by: "bob", body: "收到，已连接。" },
];

export function seedIfEmpty(db: Db): boolean {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM boards").get() as { n: number };
  if (n > 0) return false;
  seed(db);
  return true;
}

export function seed(db: Db): void {
  const tx = db.transaction(() => {
    const hash = bcrypt.hashSync(DEMO_PASSWORD, BCRYPT_COST);
    const insUser = db.prepare(
      "INSERT OR IGNORE INTO users (username, password_hash, role, must_change_password) VALUES (?, ?, ?, 1)",
    );
    insUser.run("admin", hash, "admin");
    insUser.run("alice", hash, "user");
    insUser.run("bob", hash, "user");

    const userId = (name: string) =>
      (db.prepare("SELECT id FROM users WHERE username = ?").get(name) as { id: number }).id;

    const insBoard = db.prepare("INSERT OR IGNORE INTO boards (slug, name, description) VALUES (?, ?, ?)");
    for (const b of BOARDS) insBoard.run(b.slug, b.name, b.description);

    const insPost = db.prepare(
      `INSERT INTO posts (board_id, author_id, title, body, created_at, updated_at, last_activity_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    const ids: Record<string, number[]> = {};
    let minute = 0;
    for (const b of BOARDS) {
      const boardId = (db.prepare("SELECT id FROM boards WHERE slug = ?").get(b.slug) as { id: number }).id;
      ids[b.slug] = [];
      for (const p of POSTS[b.slug]) {
        // Spread timestamps so ordering is deterministic.
        const ts = new Date(Date.now() - (200 - minute++) * 60_000).toISOString().replace("T", " ").replace("Z", "");
        const r = insPost.run(boardId, userId(p.by), p.title, p.body, ts, ts, ts);
        ids[b.slug].push(Number(r.lastInsertRowid));
      }
    }
    const insReply = db.prepare("INSERT INTO replies (post_id, author_id, body) VALUES (?, ?, ?)");
    for (const r of REPLIES) insReply.run(ids[r.board][r.idx], userId(r.by), r.body);
  });
  tx();
}
