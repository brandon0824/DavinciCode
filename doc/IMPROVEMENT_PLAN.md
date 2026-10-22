# 《达芬奇密码》多人在线桌游：微信小程序开发移植计划书

---

## 1. 项目概述与立项背景

### 1.1 项目简介
当前《达芬奇密码》（DaVinci Code）是一款基于 **Next.js 14 + Tailwind CSS + PostgreSQL** 构建的多人在线桌游 Web 应用，支持 2-4 人实时对局、26 张牌（含黑白双百搭牌 `-`）、私密开局整理、自由插入摆牌、击杀榜与全服胜率排行榜等完整特性。

### 1.2 移植微信小程序的战略价值
将 Web 端桌游移植为微信小程序具备天然的生态优势与社交加成：
1. **即开即玩，零安装门槛**：微信内下拉或扫码即开，免除浏览器输入网址、注册繁琐流程，大幅提升用户转化率与留存率。
2. **极致的熟人社交裂变**：桌游核心乐趣在于“朋友聚会开黑”。微信小程序原生支持“一键转发对战邀请卡片到微信群/好友”，好友点击卡片直接免密进房，极大缩短组局链路。
3. **微信生态闭环能力**：支持微信登录（无感授权）、触觉震动反馈、游戏音频、防熄屏常亮、切后台无缝保活以及订阅消息对局提醒。
4. **统一的多端体验**：保留原系统优秀的设计工程学（Better-UI 规范、按压反馈、双色主题美学、严密的反作弊隐私投影）。

### 1.3 核心目标与交付物
* **核心目标**：在完全保留原版《达芬奇密码》全部博弈规则、黑白百搭牌机制、观战防作弊机制和战绩排行的前提下，构建一套流畅、美观、低延迟的微信小程序端，并对现有服务端进行适配升级。
* **交付产物**：
  1. 微信小程序前端工程代码（基于 Taro React 或微信原生技术栈）。
  2. 升级后的实时网关服务（支持 WebSocket 双向通信，兼容现有 Web 端与小程序端）。
  3. 数据库适配迁移脚本（增加微信用户体系映射与安全内容审计）。
  4. 生产部署配置与合规上线文档（含 HTTPS/WSS 证书、域名白名单、合规审核指南）。

---

## 2. 核心业务与游戏规则继承

移植必须确保 100% 还原现有游戏机制与严密设计：

### 2.1 游戏对战核心玩法
1. **26 张牌牌堆体系**：
   - 黑色 0-11（12 张）+ 白色 0-11（12 张）。
   - 黑色任意百搭牌 `-`（1 张）+ 白色任意百搭牌 `-`（1 张）。
2. **私密开局整理阶段 (Private Setup Phase)**：
   - 开局发牌后，每位玩家进入私密手牌整理阶段，可自由调整百搭牌在手牌中的摆放位置并确认。
   - 在所有玩家确认前，对手端绝不下发手牌真实数据，杜绝通过网络抓包或确认时机推断百搭牌持有者。
3. **官方标准规则与自由插牌**：
   - 普通牌严格按升序排列（同点数黑在左、白在右）。
   - 百搭牌允许插入手牌任意缝隙（最左、中间或最右）；手牌区提供微调拖拽/点击插牌操作。
   - 摸牌、猜牌、猜中后选择“继续猜测”或“收手结束回合”，猜错强制倒牌并惩罚摸牌。
   - 牌堆耗尽后自动跳过摸牌，直接进入猜牌。
4. **底牌全公开复盘与击杀统计**：
   - 游戏终局时全量公开所有存活与淘汰玩家的最终底牌，并弹窗展示复盘数据。
   - 记录每位玩家猜中/猜错次数，并在对局中与结算页展示“本局击杀榜”。

### 2.2 房间与匹配体系
* **房间类型**：支持公开大厅房间、自定义房间码房间与密码加密房间。
* **房主特权与重连**：房主离开时自动顺延；房主因网络波动误退重返自建加密房时免输入密码。
* **离线容错机制**：移动端切后台容易暂停进程，维持原系统的 5 分钟断线宽限期，超时后自动清理并释放槽位。

### 2.3 战绩与个人中心
* 玩家总场次、胜场、负场、实时胜率持久化存储。
* 全服胜率排行榜（榜首金色勋章高亮，自动过滤系统管理账号）。
* 对局历史明细明细查询（开赛时间、耗时、胜负状态）。

---

## 3. 技术架构与技术选型方案

### 3.1 前端框架选型决策

| 方案 | 优势 | 劣势 | 结论 |
| :--- | :--- | :--- | :--- |
| **方案 A：Taro (React + TypeScript)** | 1. 语法栈与当前 Next.js / React 18 完全一致；<br>2. 可直接复用现有的 `gameLogic.ts` 纯逻辑计算、类型定义及自定义 Hook；<br>3. 支持 Tailwind CSS (配合 `weapp-tailwindcss`)；<br>4. 统一团队技术栈，维护成本极低。 | 需通过编译步骤输出微信小程序代码。 | **推荐采用 (首选)** |
| **方案 B：Uni-app (Vue 3)** | 移动端生态成熟，组件丰富。 | 当前工程全部为 React 18 / TypeScript，迁移至 Vue 需重写所有状态管理与核心 Hook，工作量翻倍。 | 不推荐 |
| **方案 C：微信原生小程序 (WXML/WXSS/TS)** | 无任何框架层开销，运行性能最强，与微信底层特性结合最紧密。 | 缺乏 React 现代组件抽象，代码复用率低，开发效率稍慢。 | 备选（如追求极小包体积） |

> **选型结论**：采用 **Taro 4.x + React 18 + TypeScript + Tailwind CSS** 作为小程序前端技术底座，最大化复用现有业务逻辑资产与类型约束。

### 3.2 实时通信协议重构：SSE 升级为 WebSocket (WSS)

* **现有痛点**：当前 Web 端采用 Server-Sent Events (SSE) + HTTP 动作。微信小程序基础库对标准浏览器 `EventSource` 支持有限，且 SSE 为单向通信，客户端动作仍走 HTTP，存在频繁重连与多通道并发问题。
* **小程序技术标准**：微信小程序原生提供完善的 WebSocket 客户端 API（`wx.connectSocket`、`wx.onSocketMessage` 等）。
* **升级方案**：
  ```
  +-----------------------------------------------------------+
  |              微信小程序端 (Taro React App)                |
  |  - 表现层: 卡牌布局 / 摸牌动效 / 猜牌弹窗 / 聊天面板      |
  |  - 适配层: wx.connectSocket / wx.request / wx.vibrateShort|
  +-----------------------------------------------------------+
                                |
                                | WSS (双向实时帧) + HTTPS (静态/鉴权)
                                v
  +-----------------------------------------------------------+
  |                 Node.js 实时通信服务集群                  |
  |  - 网关层: WebSocket Server (基于 `ws` / `socket.io`)     |
  |  - 协议层: 心跳保活 (Ping/Pong)、断线重连、房间频道订阅   |
  |  - 业务层: 动作校验 (Action Dispatcher)、版本防并发冲突   |
  +-----------------------------------------------------------+
                                |
                                | SQL 连接池
                                v
  +-----------------------------------------------------------+
  |                   PostgreSQL 15 数据库                    |
  |  - users 表 (增补 openid/unionid/avatar_url)              |
  |  - rooms / room_players / game_states (JSONB 快速读写)    |
  |  - match_history (永久战绩明细)                           |
  +-----------------------------------------------------------+
  ```
* **通信协议设计**：
  - **连接鉴权**：建立 WebSocket 连接时携带 `token`（由小程序登录态颁发）。
  - **心跳机制**：客户端每 10 秒发送 `PING`，服务端响应 `PONG`；超过 30 秒无心跳标记为掉线。
  - **增量下发与 Single-flight**：每次状态变化带版本号 `version`，杜绝旧状态覆盖新状态；对局数据依然执行按玩家身份过滤的**隐私投影（Projection）**。

### 3.3 用户身份与认证体系改造

小程序端摒弃传统的纯账号密码注册输入，升级为微信原生沉浸式登录体系：

```mermaid
sequenceDiagram
    autonumber
    actor Player as 玩家 (微信小程序)
    participant Client as 小程序前端
    participant Server as 游戏后端 API
    participant Wechat as 微信开放平台接口
    participant DB as PostgreSQL 数据库

    Player->>Client: 打开小程序 / 点击登录
    Client->>Client: 调用 wx.login() 获取 jscode
    Client->>Server: POST /api/wx/login { code }
    Server->>Wechat: GET sns/jscode2session?appid&secret&js_code
    Wechat-->>Server: 返回 { openid, session_key, unionid }
    Server->>DB: 根据 openid 查询或注册用户
    DB-->>Server: 返回用户信息 (id, username, stats)
    Server-->>Client: 签发自定义 Token (JWT) 与 用户基础信息
    Client->>Client: wx.setStorageSync('auth_token', token)
    Note over Client,Server: 后续 HTTP/WSS 请求均在 Header 携带 Bearer Token
```

* **昵称与头像获取规范**：
  - 遵循微信最新规范，废弃 `getUserInfo`，改用 `<button open-type="chooseAvatar">` 选择头像，并配合 `<input type="nickname">` 让玩家设置游戏昵称。
* **老用户绑定能力（可选）**：
  - 提供“绑定已有 Web 账号”入口，通过输入原网页版账号密码，将已有的对战数据与当前微信 `openid` 关联，实现双端数据互通。

### 3.4 数据库表结构增量扩展

现有表结构保持主体兼容，针对微信生态做如下增量迁移：

```sql
-- 1. users 表扩充微信字段
ALTER TABLE users ADD COLUMN IF NOT EXISTS openid VARCHAR(64) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS unionid VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(512);
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_guest BOOLEAN DEFAULT FALSE;
CREATE INDEX IF NOT EXISTS idx_users_openid ON users(openid);

-- 2. 补充房间动作与防重放唯一约束
CREATE TABLE IF NOT EXISTS game_actions_log (
    id SERIAL PRIMARY KEY,
    room_id VARCHAR(64) NOT NULL,
    action_id VARCHAR(64) NOT NULL,
    username VARCHAR(64) NOT NULL,
    action_type VARCHAR(32) NOT NULL,
    payload JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_room_action UNIQUE (room_id, action_id)
);

-- 3. 房间消息敏感词审计标识
ALTER TABLE room_messages ADD COLUMN IF NOT EXISTS is_audited BOOLEAN DEFAULT TRUE;
```

---

## 4. 微信特有生态能力深度集成

### 4.1 一键分享卡片与深度链接进房
* **微信聊天卡片分享 (`onShareAppMessage`)**：
  - 房主或房内玩家在等待大厅点击“邀请好友”，拉起微信分享面板。
  - 分享卡片定制：动态展示当前房间名称、当前人数（如 `2/4 人等待中`）以及房间暗号。
  - 路由直达：好友点击聊天卡片直接进入路径 `pages/room/index?roomId=8888&autoJoin=1`，免去手动输入房间号环节。
* **朋友圈分享与战绩海报 (`onShareTimeline`)**：
  - 结算界面提供“生成战绩海报”功能，利用原生 Canvas 或 `wxml-to-canvas` 绘制胜利结算海报（胜者高光手牌、击杀数、胜率提升标识），方便发朋友圈炫耀。

### 4.2 微信原生触觉震动与音频反馈
* **触觉震动反馈 (`wx.vibrateShort`)**：
  - 摸到百搭牌 `-`：触发中等触感震动，增加惊喜博弈感。
  - 猜中对手手牌：触发轻微连续震动 2 次（成功反馈）。
  - 猜错手牌倒下：触发重质感单次震动（失败反馈）。
  - 倒计时剩余 10 秒催促：每秒微震提醒，避免玩家切神错过回合。
* **环境音效与背景音 (`wx.createInnerAudioContext`)**：
  - 准备洗牌音效、卡牌抽取音效、落子翻牌音效、胜负结算音效，支持在设置面板独立静音。

### 4.3 熄屏常亮与切后台生命周期管理
* **对局防熄屏常亮**：进入游戏对局页面后，自动调用 `wx.setKeepScreenOn({ keepScreenOn: true })`，退出房间恢复常态。
* **切后台保活与重连机制**：
  - 监听 `wx.onAppHide`：标记客户端进入休眠状态，暂停音频，向服务端上报 `app_blur`。
  - 监听 `wx.onAppShow`：立即发送重同步请求，获取当前最新快照版本 `fetchSnapshot(version)`，补齐错过对局日志，平滑重连。

### 4.4 微信订阅消息对局提醒
* 申请微信对局模板消息：
  - **开局满员提醒**：“您加入的房间 [8888] 人数已满，对局即将开始，点击进入”。
  - **回合超时提醒**：“达芬奇密码对局正在等待您出牌，请尽快处理”。
* 在等待大厅提示用户“勾选订阅提醒”，极大提升异步组局成功率。

---

## 5. UI/UX 移动端竖屏沉浸式重构

小程序以**全竖屏、单手可操作、高沉浸感暗黑桌游美学**为设计目标，全面落地原项目定义的 `better-ui` 规范。

### 5.1 界面安全区与流式布局
* **顶部安全区**：精准适配各类机型刘海屏、打孔屏与 iPhone 灵动岛，避开右上角微信原生“胶囊按钮”（通过 `wx.getMenuButtonBoundingClientRect` 动态计算安全留白）。
* **底部安全区**：适配 iOS 底部横条（`padding-bottom: env(safe-area-inset-bottom)`），防止底部手牌和操作按键误触。

### 5.2 竖屏对战棋盘视口划分

```
+-----------------------------------------------------------+
| 顶部状态栏: 房号/离线状态/设置/退出      [微信胶囊按钮留白] |
+-----------------------------------------------------------+
| 对手区 (折叠或环形阵列排布 1~3 位对手):                  |
| [玩家B: 4张暗牌]  [玩家C: 3张牌(已倒1张)]  [玩家D: 淘汰]   |
+-----------------------------------------------------------+
| 中央战局区:                                               |
| - 公共牌堆 (剩余黑牌 X 张 / 白牌 Y 张)                    |
| - 当前回合指示器 & 30秒倒计时圆环                         |
| - 核心战局播报浮条 (例: "张三 猜测 李四 第3张牌为 7 -> 猜中!")|
+-----------------------------------------------------------+
| 本人操作手牌区 (核心互动区):                              |
| [ 0 ][ 3 ][ - ][ 8 ][ 11 ] (大卡片直观显示，立体光影)      |
| [ ⇄ 调整百搭牌位置 ]  [ 摸黑牌 ]  [ 摸白牌 ]             |
+-----------------------------------------------------------+
| 快捷工具栏: [ 击杀榜 ]  [ 动态日志 ]  [ 局内聊天/快捷表情 ] |
+-----------------------------------------------------------+
```

### 5.3 交互细节与微动效规范
1. **按压反馈 (Scale on Press)**：所有卡牌、数字键、操作按钮均附加 `active:scale-[0.96] transition-transform duration-100`。
2. **3D 翻牌动效**：被猜中或倒牌时，卡牌执行 3D 沿 Y 轴平滑翻转 180 度亮牌动效。
3. **百搭牌微调手感**：摸到百搭牌时，手牌间隙高亮展示“可插入槽位”，支持点击缝隙直观插入，降低移动端操作失误。
4. **数字猜牌小键盘**：淘汰传统下拉选框，采用九宫格风格的大数字触控面板（0-11 与 `-` 键），单手大拇指即可轻快点选。

---

## 6. 安全合规、隐私保护与反作弊机制

### 6.1 小程序类目与资质合规准备
* **类目选择**：
  - 路径一（轻量互动）：选择“社交 - 熟人社交 / 休闲娱乐”或“工具 - 桌游辅助”，无充值内购，仅朋友联机对战。
  - 路径二（正式游戏类目）：选择“小游戏”类目（需办理软件著作权登记证书/软著，并提交游戏内容自审报告）。
* **免责声明与服务协议**：
  - 游戏内所有积分与战绩仅作为娱乐统计，不涉及任何虚拟货币交易与现金筹码，并在进入小程序时弹出《用户许可协议与免责声明》。

### 6.2 文本与内容安全审核 (`msgSecCheck`)
微信官方对用户自定义内容有强监管要求：
1. **用户名与房间名过滤**：创建房间名、自定义房间密码提示、修改个人昵称时，调用微信服务端 `security.msgSecCheck` 接口，拦截敏感词。
2. **局内聊天内容过滤**：房间内文字消息实时过审，拦截政治、涉黄、暴力言论，或者在初版中仅开放“快捷预设词汇”与“emoji 表情”，杜绝违规风险。
3. **头像合规校验**：用户上传自定义头像需调用微信 `security.imgSecCheck` 进行图像内容安全识别。

### 6.3 微信用户隐私保护指引协议接入
* 接入微信官方隐私保护弹窗协议（`wx.onNeedPrivacyAuthorization`）。
* 在用户首次进入小程序或选择头像昵称前，展示微信官方合规的《隐私保护指引》说明。

### 6.4 权威服务端防作弊架构 (Server-Authoritative)
* **客户端零数据作弊**：所有洗牌、发牌、点数判定均在服务端内存中完成，写入数据库。
* **按身份动态脱敏（Projection）**：下发给特定玩家的 JSON 中，**绝对不包含**对手未翻开的真实牌值，也不包含公共牌堆中卡牌的实际数字。即便抓包破解小程序代码，也无法透视底牌。
* **动作重放与唯一性检验**：每个猜牌、插牌动作携带客户端 UUID `action_id`，服务端结合数据库唯一约束防重复提交、防连击。

---

## 7. 服务端与基础设施部署改造

### 7.1 域名与证书合规（微信强制要求）
* 微信小程序要求所有请求必须使用合规的 **HTTPS** 与 **WSS**，且域名必须在工信部完成 ICP 备案。
* 在微信公众平台后台配置 `request`、`socket`、`uploadFile`、`downloadFile` 的合法域名清单（例如 `https://davinci.yourdomain.com` 与 `wss://davinci.yourdomain.com`）。

### 7.2 服务端网关升级与 Docker 编排
依托现有成熟的 Docker 环境，在现有的 Next.js 与 PostgreSQL 基础上，增加一个高效的 WebSocket 实时通信网关容器：

```yaml
version: '3.8'

services:
  # 1. 数据库容器 (现有保持不变)
  postgres:
    image: postgres:15-alpine
    container_name: davinci-postgres
    restart: always
    environment:
      POSTGRES_DB: davinci
      POSTGRES_USER: root
      POSTGRES_PASSWORD: brandon_pgdb
    volumes:
      - ${PG_DATA_DIR}:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  # 2. Web API 与后台服务 (Next.js 14)
  web-api:
    build: .
    container_name: davinci-web
    restart: always
    environment:
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USER=root
      - DB_PASSWORD=brandon_pgdb
      - DB_NAME=davinci
      - WX_APPID=${WX_APPID}
      - WX_APPSECRET=${WX_APPSECRET}
    depends_on:
      - postgres
    ports:
      - "127.0.0.1:60824:60824"

  # 3. 实时 WebSocket 网关服务 (轻量高性能 Node.js)
  ws-gateway:
    build:
      context: .
      dockerfile: Dockerfile.ws
    container_name: davinci-ws
    restart: always
    environment:
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USER=root
      - DB_PASSWORD=brandon_pgdb
      - DB_NAME=davinci
    depends_on:
      - postgres
    ports:
      - "127.0.0.1:60825:60825"

  # 4. Nginx 反向代理与 SSL 终结
  nginx:
    image: nginx:alpine
    container_name: davinci-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - web-api
      - ws-gateway
```

### 7.3 Nginx 配置关键规则示例
```nginx
# HTTP API
location /api/ {
    proxy_pass http://127.0.0.1:60824;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}

# WebSocket 实时长连接
location /ws/ {
    proxy_pass http://127.0.0.1:60825;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "Upgrade";
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
}
```

---

## 8. 项目实施路线图与里程碑计划 (WBS)

整个移植项目按 **5 个迭代周期** 推进，预计历时 **4~5 周**：

### 阶段一：架构重构与环境搭建 (第 1 周)
* [x] 确定微信小程序 AppID 与开发环境账号配置。
* [ ] 初始化基于 Taro 4.x + React 18 + TypeScript + Tailwind 的小程序客户端仓库。
* [ ] 服务端新增微信一键登录鉴权模块（`code2session` 与 JWT 颁发）。
* [ ] 设计与搭建独立 WebSocket 服务基础骨架，打通客户端与服务端的保活心跳。
* [ ] 数据库完成微信字段迁移（`openid`, `avatar_url` 等）。

### 阶段二：大厅、房间与核心游戏逻辑对接 (第 2 周)
* [ ] 移植通用 `gameLogic.ts` 纯逻辑计算模块至小程序端公共目录。
* [ ] 实现小程序端首页/大厅面板：房间列表、创建房间、加密加入、快捷匹配。
* [ ] 实现房间等待大厅组件：成员列表展示、准备状态、房主控制、房间动态提示。
* [ ] 联调 WebSocket 实时房间事件分发（进房、退房、踢人、房主变更）。

### 阶段三：对局棋盘与交互核心突破 (第 3 周)
* [ ] 研发竖屏对战核心界面：顶部对手牌区（暗牌脱敏）、中央公共牌堆与动态条、底部操作手牌区。
* [ ] 研发私密开局整理模式：百搭牌自由插入交互与确认流程。
* [ ] 研发摸牌、数字键盘猜牌、继续/收手决策面板。
* [ ] 研发终局底牌全公开复盘弹窗、防自动退出机制与击杀榜统计。

### 阶段四：微信特有能力集成与细节打磨 (第 4 周)
* [ ] 集成微信分享卡片 (`onShareAppMessage`) 与扫码直达进房。
* [ ] 集成触觉震动反馈 (`wx.vibrateShort`)、翻牌音效与防熄屏常亮控制。
* [ ] 处理切后台暂离保活与重新唤醒数据静默差量同步。
* [ ] 接入微信内容安全检测 API (`msgSecCheck`)，规范敏感词拦截。
* [ ] 接入微信隐私协议保护弹窗规范。

### 阶段五：真机适配、压测调优与提审上线 (第 5 周)
* [ ] 多机型真机测试（涵盖 iPhone 灵动岛机型、全面屏安卓以及折叠屏）。
* [ ] WebSocket 并发压力测试与重连鲁棒性演练（模拟断网、弱网环境）。
* [ ] 准备小程序提审材料（介绍文案、演示视频、类目资质与隐私指引）。
* [ ] 提交微信官方审核并正式发布上线，部署生产监控与异常告警。

---

## 9. 质量保障与验收标准

| 模块 | 核心验收项 | 期望指标 |
| :--- | :--- | :--- |
| **首屏与冷启动** | 小程序冷启动到大厅完全可操作耗时 | 4G/WiFi 环境下 ≤ 1.5 秒 |
| **实时对战延迟** | 猜牌、摸牌动作从点击到全员广播生效时间 | 局域网/同城公网 ≤ 100ms，跨地域 ≤ 300ms |
| **断线恢复鲁棒性** | 微信切后台聊天 1 分钟后返回游戏 | 300ms 内完成静默状态拉取，画面无跳变错位 |
| **安全与隐私** | 任意第三方抓包与控制台嗅探对手未翻开底牌 | 100% 仅返回混淆 slotId，绝无泄露真实点数可能 |
| **分享进房成功率** | 点击微信好友对局卡片到直达房间等待席位 | 成功率 ≥ 99.5%，免输入房间号与密码（房主特权） |
| **内容合规** | 房间名、自定义昵称违规文字过滤 | 100% 经由安全接口拦截违规内容 |
