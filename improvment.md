# Da Vinci Code Online — P1 产品与增长优化方案

> 创建日期：2026-12-28  
> 适用项目：`/Users/brandonng/PersonalProj/DavinciCode`（生产域名：`https://davinci.brandonng.cc`）  
> 文档定位：在**不改动原版联机核心游戏逻辑**的前提下，围绕**社交裂变、分享点击率、次日复访留存**落地的 P1 开发计划。

---

## 0. 硬性约束与红线

所有 P1 改动必须遵守以下约束：

1. **零改动原版核心对局逻辑**：不得修改 `src/lib/gameLogic.ts`、`src/app/api/rooms/[roomId]/game/route.ts` 及原版建房/出牌/猜牌/结算后端流程。
2. **公平推理原则**：不得加入猜牌辅助提示、候选数字过滤或剧透逻辑；所有题目与分享文案不得泄露未翻开牌面。
3. **既有权限与默认语言不变**：
   - 首页 `/` 默认英文（`en`）；
   - 排行榜 `/stats` 与 `/api/stats` 仅限已登录正式账号（排除游客）；
   - 在线人数仅限 `admin` 可见。
4. **前端样式与动效规范**：不使用 `transition-all`，显式声明过渡属性，尊重 `prefers-reduced-motion`，保持 `360px+` 移动端适配与浅/暗双主题一致。
5. **不引入数据库迁移**：P1 三项均采用纯前端或静态资源方案实现，降低上线风险。

---

## 1. 总览与优先级

| 编号 | 模块 | 核心目标 | 预估工作量 | 是否碰原版联机逻辑 | 推荐顺序 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P1-1** | 结算一键分享战绩挑战文案 | 把单局完局转化为 Discord / 群聊 / KakaoTalk / LINE 裂变流量 | 小（0.5 天） | 否（联机端仅结算弹窗加按钮） | **第 1 个做** |
| **P1-2** | 中/韩/日与 `/solo` 专属 OG 分享图 | 提升非英文市场和单机模式在社交平台的链接预览点击率 | 中（0.5～1 天） | 否 | **第 2 个做** |
| **P1-3** | 每日一题（Daily Puzzle） | 建立每日复访习惯 + 连胜打卡 + 持续新鲜内容信号 | 中大（1～2 天） | 否（完全独立静态模块） | **第 3 个做** |

---

## 2. P1-1：结算「一键分享战绩挑战文案」

### 现状缺口
- 已核对 [SoloClient.tsx](file:///Users/brandonng/PersonalProj/DavinciCode/src/app/solo/SoloClient.tsx)：目前**无任何 `share` / `clipboard` 分享能力**，玩家打赢 Hard AI 后缺少零成本炫耀与拉新出口。
- 联机对局结算弹窗目前也仅支持展示结果与再来一局。

### 产品设计
1. **无剧透、类 Wordle 短文案**（支持 `en` / `zh` / `ko` / `ja` 四语）：
   - 包含信息：站点标题、模式与难度（如 `1v2 · Hard AI`）、胜负结果、猜中/失误/跳过轨迹 Emoji（不含具体牌面数字）、回合数或用时、带来源参数的落地链接。
   - 示例（英文）：
     ```text
     Da Vinci Code Online · Solo (Hard · 1v2)
     Victory in 6 turns!
     🟩🟩⬛ · 🟩⬜ · 🟩🏆
     Can you beat it?
     https://davinci.brandonng.cc/solo?ref=share_solo
     ```
   - 示例（韩文）：
     ```text
     다빈치코드 온라인 · AI 대전 (고급 · 1v2)
     6턴 만에 승리!
     🟩🟩⬛ · 🟩⬜ · 🟩🏆
     도전해 보세요:
     https://davinci.brandonng.cc/ko/solo?ref=share_solo
     ```
2. **复制与分享策略（沿用此前 macOS Chrome 踩坑结论）**：
   - **桌面端**：直接调用 `navigator.clipboard.writeText(text)`（失败时降级隐藏 `textarea` + `execCommand('copy')`），避免调用桌面 Chrome `navigator.share` 导致文本与 URL 拼接异常。
   - **触屏移动端**：优先调用 `navigator.share({ text })`（文案末尾已含唯一纯 URL，**不再**同时传 `url` 字段以免重复拼接），取消或不支持时回退复制。
   - 复制成功后按钮短暂显示「已复制 / Copied / 복사됨 / コピーしました」（2 秒后恢复）。
3. **埋点统计**（接入 `src/lib/analytics.ts`）：
   - `solo_share_result`：字段 `{ locale, difficulty, botCount, outcome, method: 'copy' | 'native_share' }`
   - `multi_share_result`：字段 `{ locale, outcome, method: 'copy' | 'native_share' }`（如同步加在联机结算弹窗）
   - 落地页读取 `?ref=share_solo` / `?ref=share_multi` 交由 Umami 自然归因。

### 涉及文件
- 新增：`src/lib/shareCard.ts`（轨迹映射、四语文案生成、长度上限控制、纯复制/移动端分享工具）
- 新增：`src/lib/shareCard.test.ts`（四语格式、无牌面泄露、Emoji 截断、无重复 URL 单测）
- 修改：`src/app/solo/SoloClient.tsx`（记录本局简要动作结果 `guess`/`miss`/`pass` 数组；在结算弹窗 `isGameOver` 区域增加分享按钮）
- 可选修改：`src/app/room/[roomId]/RoomClient.tsx`（仅在终局展示层加分享按钮，不改任何 API 请求）
- 修改：`src/lib/analytics.ts`

### 验收标准
- [ ] 四语输出格式清晰、不含任何具体牌面数字、URL 仅出现一次且可点击。
- [ ] 桌面 Chrome / Safari 点击复制得到纯净文本，移动端可正常拉起系统分享面板。
- [ ] `npm test`、`npx tsc --noEmit`、ESLint 全部通过。
- [ ] 确认未修改 `gameLogic.ts` 及任何游戏 API。

---

## 3. P1-2：中 / 韩 / 日及 `/solo` 本地化 OG 分享图

### 现状缺口
- 已核对代码：`/zh`、`/ko`、`/ja` 首页及旗下指南页（如 [ko/page.tsx](file:///Users/brandonng/PersonalProj/DavinciCode/src/app/ko/page.tsx)）目前仍共用英文版 `/opengraph-image`、`/rules/opengraph-image`、`/strategy/opengraph-image`、`/puzzles/opengraph-image`、`/coda-vs-algo/opengraph-image`。
- `/solo` 与 `/{zh,ko,ja}/solo` 缺少专属 OG 预览图。
- 在 KakaoTalk、LINE、X、微信、Discord 中转发日韩中链接时，预览图仍是英文卡片，会拉低社交点击率。

### 关键技术风险提醒
- 现有 [ogImage.tsx](file:///Users/brandonng/PersonalProj/DavinciCode/src/lib/ogImage.tsx) 使用 `next/og` 的 `ImageResponse` 并设置 `fontFamily: 'sans-serif'`。
- **Linux Docker 容器默认不包含完整中/韩/日字体**，直接用 `next/og` 渲染中文/韩文/日文会出现方块乱码（`□□□`）或构建变慢。

### 推荐实现方案（静态预渲染 PNG，零容器负担）
1. **方案 A（推荐）**：新增一次性生成脚本 `scripts/generate-og-images.mjs`，用本地无头浏览器（仓库已有 Playwright 依赖）渲染统一的暗色沙龙风 `1200×630` HTML 模板，导出静态 PNG 到 `public/og/`：
   - `public/og/solo-en.png`、`solo-zh.png`、`solo-ko.png`、`solo-ja.png`
   - `public/og/home-zh.png`、`home-ko.png`、`home-ja.png`
   - 指南页首批至少覆盖 `rules`、`strategy`、`puzzles`、`coda-vs-algo` 的 `zh`/`ko`/`ja` 版本（可按需先做 `home` + `solo` 共 7 张，再扩展 12 张指南图）。
   - 优点：Docker 镜像零字体膨胀、线上毫秒级响应、CJK/韩文/日文排版 100% 精准无乱码。
2. **备选方案 B**：使用 `next/og` 运行时生成并内置子集化字体文件（体积与维护成本更高，仅在需要动态变化文字时采用）。

### 涉及文件
- 新增：`scripts/generate-og-images.mjs`（仅本地执行，不进入生产运行时）
- 新增：`public/og/*.png`（`1200×630`）
- 修改：`src/app/solo/page.tsx`、`src/app/{zh,ko,ja}/solo/page.tsx`
- 修改：`src/app/{zh,ko,ja}/page.tsx` 及对应指南页 `page.tsx` 的 `ogImage` 配置
- 修改：`src/lib/seo.ts`（同步对应语言的 JSON-LD `image` URL，确保与 `og:image` 一致）
- 修改：`src/lib/seo.test.ts`（校验各语言 `og:image` 指向对应本地化文件且不回退到错误语言）
- 修改：`next.config.js`（为 `/og/:path*` 配置合理静态缓存头）

### 验收标准
- [ ] 所有生成的图片尺寸严格为 `1200×630`，无文字截断、重叠或豆腐块乱码。
- [ ] `/ko`、`/ja`、`/zh`、`/solo` 及其子页的 `og:image` 和 `twitter:image` 均返回 HTTP 200（`image/png`）。
- [ ] `npm run build`、`npm test`、ESLint 全部通过。

---

## 4. P1-3：每日一题（Daily Puzzle）

### 价值与定位
- 把现有的 5 道静态推理题扩展为**每天全球同题、可打卡、可连胜、可分享**的独立轻玩法，复刻推理/填字游戏（如 Wordle、Chess.com Daily Puzzle）的核心次日留存飞轮。
- 长期来看，每日刷新主题与社媒分享内容能持续带来回访流量和自然外链。

### 架构设计（纯前端 + 零数据库改动）
1. **题目确定性轮换**：
   - 基于 UTC 日期计算题号：`dayNumber = Math.floor((Date.now() - EPOCH_UTC_MS) / 86400000)`；
   - 通过 `index = ((dayNumber % DAILY_PUZZLE_BANK.length) + DAILY_PUZZLE_BANK.length) % DAILY_PUZZLE_BANK.length` 保证全球用户同一天看到同一道题。
2. **题库与唯一解校验（强制）**：
   - 首批至少准备 **14～30 道**题目（可复用并校验现有 5 道题，再补充不同难度：入门/进阶/终局/双百搭陷阱）。
   - 写一个 Vitest 约束求解校验测试：**遍历题库每一道题，穷举 26 张牌的合法排列，证明在升序 + 同号黑左白右 + 百搭规则 + 已知弃牌/失误线索下，答案目标格有且仅有 1 个唯一解**，绝不允许出现「二选一靠蒙」的题目。
3. **本地进度与连胜状态（`localStorage`）**：
   - 键名：`davinci_daily_v1`
   - 保存字段：`{ solvedDays: Record<string, { attempts: number; won: boolean }>, streak: number, bestStreak: number, lastSolvedDay: string | null }`
   - 每天最多给 3 次作答机会（答错不剧透答案，仅提示「推理不一致，还剩 X 次机会」；用完或答对后才解锁完整文字证明）。
4. **复用 P1-1 分享文案**：
   - 完成当日题目后一键复制：
     ```text
     Da Vinci Code Daily #12 — 1/3 · Streak: 4
     🟩
     https://davinci.brandonng.cc/daily?ref=share_daily
     ```
5. **路由与 SEO / GEO 同步接入**：
   - 新增路由：`/daily`、`/zh/daily`、`/ko/daily`、`/ja/daily`（对应 4 语 `hreflang` 互链）。
   - 更新 `src/lib/seo.ts`（`PUBLIC_INDEXABLE_ROUTE_PAIRS`：sitemap 由 24 URL 扩至 28 URL）、`scripts/indexnow.mjs`、`public/llms.txt`、`public/llms-full.txt`。
   - 在 `Footer.tsx`、`HomeClient.tsx`、`/{zh,ko,ja}` 首页以及 `PuzzlesClient.tsx` 中添加显眼的交叉内链入口。
   - **重要**：初始 SSR HTML 中提供题目背景与规则说明，但**不要在 HTML/JSON-LD 里明文暴露答案解析**（或放在交互后展示），兼顾可抓取性与可玩性。

### 涉及文件
- 新增：`src/lib/dailyPuzzle.ts`（UTC 日期计算、题库定义、四语题面与证明）
- 新增：`src/lib/dailyPuzzle.test.ts`（约束求解器唯一解校验 + 日期边界/连胜计算单测）
- 新增：`src/app/daily/DailyPuzzleClient.tsx`（复用 `GameTile` 组件，适配浅/暗主题与移动端）
- 新增：`src/app/daily/page.tsx`、`src/app/{zh,ko,ja}/daily/page.tsx`
- 修改：`src/lib/seo.ts`、`src/lib/seo.test.ts`、`scripts/indexnow.mjs`、`src/components/Footer.tsx`、`src/lib/analytics.ts`、`public/llms.txt`、`public/llms-full.txt`
- 适度入口：`src/app/HomeClient.tsx`、`src/app/{zh,ko,ja}/*HomeClient.tsx`、`src/app/puzzles/PuzzlesClient.tsx`

### 验收标准
- [ ] 题库每一道题通过约束求解器唯一解断言测试。
- [ ] 跨天（UTC 00:00）自动切题，连胜统计与断签重置逻辑准确。
- [ ] 完题后可一键复制无剧透战绩并正确携带 `?ref=share_daily`。
- [ ] 4 个语言页 `/daily`、`/{zh,ko,ja}/daily` 均有独立 `title`/`description`/`hreflang`/JSON-LD 且返回 HTTP 200。
- [ ] `npm run build`、`npm test`、ESLint、`node scripts/indexnow.mjs --dry-run --offline`（28 URL）全部通过。

---

## 5. 推荐执行清单与配合项

- [x] **P1-1**：完成 `shareCard.ts` + 结算分享按钮 + 埋点 + 联调测试
- [x] **P1-2**：生成 `public/og/*.png`（23 张 `1200×630` 静态图）+ 接入 `zh`/`ko`/`ja`/`solo`/`daily` 元信息与 JSON-LD
- [x] **P1-3**：编写并验证 `dailyPuzzle.ts` 题库（14 题穷举唯一解校验通过）+ 4 语 `/daily` 页面 + sitemap（28 URL）/IndexNow 更新
- [ ] **上线后联动**：部署完成后执行 `npm run seo:indexnow`，并在 GSC 对 `/daily`、`/ko/daily`、`/ja/daily` 提交 `Request Indexing`；同步可搭配 [video.md](file:///Users/brandonng/PersonalProj/DavinciCode/video.md) 的短视频模板推广每日一题挑战。
