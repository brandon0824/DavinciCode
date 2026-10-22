# DaVinci Code Online Multiplayer Board Game

This is a real-time online multiplayer implementation of the classic **DaVinci Code (Coda)** board game, built using **Next.js 14 App Router + Tailwind CSS + Framer Motion + PostgreSQL**. Docker deployment uses separate Next.js application and PostgreSQL 15 containers managed by Docker Compose.

Language Options:
- [English Documentation](README.md)
- [Chinese Documentation / 中文文档](README_zh.md)

Project Documents:
- [Architecture Document](doc/design.md)
- [Chinese Architecture Document / 中文架构设计文档](doc/design_zh.md)
- [Improvement Plan / 优化计划](doc/IMPROVEMENT_PLAN.md)
- [Operations Guide / 运维手册](doc/OPERATIONS.md)

---

## ✨ System Features & Highlights

* **🔑 Mandatory User Registration & Secure Authentication (bcrypt)**:
  * **Login Gatekeeper**: Users must register or log in to a valid user account before creating or joining any room. Both frontend UI and backend PostgreSQL database strictly enforce user identity verification.
  * **bcrypt Password Hashing**: New passwords use bcrypt; legacy Base64 records are upgraded to bcrypt after a successful login. Passwords must be at least 7 characters long.
  * **Session Persistence**: User sessions automatically persist in browser `sessionStorage`, avoiding repeated logins on page refresh.

* **👑 System Admin User & Exclusive Management Dashboard (`/admin`)**:
  * **Pre-seeded Admin Account**: The `admin` account is initialized with the deployment-time `ADMIN_PASSWORD` environment variable; production credentials are never stored in documentation;
  * **Leaderboard Exclusion**: Admin user is automatically filtered out from public leaderboards (`/stats`), keeping ranks pure for genuine players;
  * **Exclusive Admin Dashboard (`/admin`)**: Accessible exclusively by `admin`. Features responsive data tables and summary metrics displaying all registered users: Username, Wins/Losses/Total Games, Win Rate %, 15s Heartbeat Online Status (`🟢 Online / ⚪ Offline`), Registration Time, and Last Active Time.
  * **Permission Isolation Guard**: The `admin` user is dedicated to server management and has zero room creation or game battle permissions. Attempting to create or join rooms triggers automatic error prevention.

* **🃏 Private Opening Setup, Black & White Wildcard Jokers (`-` Cards) & Free Position Placement**:
  * **26 Cards Total Deck**: Black 0-11 (12 cards) + White 0-11 (12 cards), plus **1 Black Wildcard Joker `-`** and **1 White Wildcard Joker `-`**.
  * **Private Setup Before the First Turn**: After a match starts, every player privately arranges any opening wildcard and confirms their hand. Opponents receive no hand data during this phase, so readiness timing cannot reveal who drew a wildcard.
  * **Free Slot Placement & Position Adjustments**: Following official DaVinci Code rules, when drawing or holding a Wildcard Joker (`-`), players can **freely choose its insertion slot** anywhere in their hand (far left, between cards, or far right) to trick opponents. Provides interactive "`⇄ Reposition`" controls on hand cards.

* **🏆 Per-Match Guess Leaderboard & Result Notifications**:
  * Each successful and failed guess is counted for the current match and displayed in the in-room **Guess Leaderboard** and final settlement review.
  * New guess results are shown to all connected players as a transient notification, while the room log remains the authoritative history.

* **🏆 Personal Battle History & Global Leaderboard (`/stats`)**:
  * Permanently records player statistics (`total_games`, `total_wins`, `total_losses`) in the `users` table and match details in `match_history`.
  * The `/stats` page showcases "Personal Match History" and "Global Win Rate Leaderboard" (with gold 🥇 styling for rank #1), perfectly responsive on mobile devices.

* **🎉 Settlement Modal with Manual Acknowledgment & Full Hand Disclosure**:
  * Displays a victory/game over modal revealing **all players' final hand card values and wildcards** upon game completion for full disclosure and review.
  * Auto-redirect is disabled; players return to the room lobby only when clicking `[Return to Waiting Room (Prepare Next Round)]`.

* **⏰ 30-Second Multiples Inaction Reminder**:
  * Triggers a timer during active turns. If inaction exceeds 30s, 60s, 90s..., an animated warning toast alerts the player.

* **🎨 Modern Better-UI Design & Dual Theme Modes**:
  * Built following `better-ui` engineering guidelines with tactile press feedback (`Scale on Press`), concentric radii, soft shadows, and Light/Dark mode toggling.
  * Fully optimized for mobile screens (iPhone/Android) with zero text wrapping or vertical misalignment.

* **🟢 Real-time Global Online Counter & 15s Heartbeat Window**:
  * Displays **`🟢 Active Online Players: X`** with a pulsing emerald status indicator at the footer of all pages.
  * Silent client heartbeat runs every 4 seconds. Closing browser tabs automatically deducts offline users within 15 seconds.

* **⚠️ 5-Minute Room Disconnection Auto-Cleanup & Room Event Logs**:
  * Automatically removes inactive room players who close Chrome tabs or lose connection for over 5 minutes, freeing room slots. The longer grace period avoids removing users whose mobile browser temporarily suspends background JavaScript.
  * Host status is seamlessly transferred to remaining room members if the host disconnects.
  * Waiting room lobby displays a **`📢 Room Event Log`** stream tracking player joins (`📢`), leaves (`🚪`), and offline cleanups (`⚠️`).
  * Chat messages are deleted immediately when a room is closed, including when the last player leaves.

* **🔑 Room Host Password Bypass for Returning**:
  * Room hosts returning to their own password-protected room bypass the password prompt on frontend and backend.

* **🐳 Docker Deployment & Data Volume Persistence**:
  * Shell scripts provided: `docker-build.sh` (one-click deployment) and `cleanDBAndRestart.sh` (one-click database wipe & restart).
  * Host volume directory `${PG_DATA_DIR}:/var/lib/postgresql` preserves all user accounts and battle history across container rebuilds. Docker requires `PG_DATA_DIR` in `.env.docker`.

* **🌐 Direct External Database Connection Support**:
  * Automatically exposes PostgreSQL port `5432` and enables `listen_addresses = '*'`, allowing direct external management via Navicat, DBeaver, DataGrip, or pgAdmin.

---

## 🛠️ Technology Stack

* **Core Framework**: Next.js 14 (App Router)
* **Frontend UI & Animations**: React 18, Tailwind CSS, Framer Motion, Lucide React
* **Backend API**: Next.js Route Handlers (RESTful APIs)
* **Password hashing**: bcrypt with legacy hash migration
* **Database**: PostgreSQL (with `pg` connection pool & JSONB data storage)
* **Containerization**: Docker Compose (separate Next.js and PostgreSQL 15 services)

---

## 🔌 External Database Connection Info (Navicat / DBeaver / DataGrip)

After allowing inbound TCP port `5432` in your server firewall / cloud security group:

- **Host**: Your Linux server's public IPv4 address
- **Port**: `5432`
- **Database**: `davinci`
- **Username**: The configured `DB_USER` application/database user
- **Password**: `brandon_pgdb` (fixed Docker PostgreSQL `root` role password)

---

## 🚀 Quick Start

Supports **Docker one-click deployment** or **Local Node.js environment**.

### Option 1: Docker One-Click Shell Script Deployment (Recommended, Port 60824)

Before running the Docker scripts, create a root `.env.docker` containing only these two deployment settings:

```env
ADMIN_PASSWORD=change-me-admin
PG_DATA_DIR=/root/davinci_pgdata
```

`ADMIN_PASSWORD` is only the web admin login password. Docker PostgreSQL uses fixed credentials `root` / `brandon_pgdb`.

The Compose PostgreSQL service listens on all interfaces and maps port `5432` to the host; the app binds to `127.0.0.1:60824`. Restrict database access with your server firewall or cloud security group.

Docker Compose runs separate Node.js application and PostgreSQL database services:

1. **Run Deployment Script**:
   ```bash
   chmod +x docker-build.sh && ./docker-build.sh
   ```
2. **Reset/Wipe Database and Re-deploy Script** (Optional):
   ```bash
   chmod +x cleanDBAndRestart.sh && ./cleanDBAndRestart.sh
   ```
3. **Access Game**:
   Open `http://127.0.0.1:60824` on the server, or use the domain configured through Nginx. The app port binds to localhost by default.

---

### Option 2: Local Node.js Development Environment

Requires [Node.js (>= 22.23.4)](https://nodejs.org) and [PostgreSQL (14+)](https://www.postgresql.org).

#### 1. Install Dependencies
```bash
npm install
```

#### 2. Configure Environment Variables
Configure the root `.env.local` file before starting. Local Node.js startup reads database and admin settings directly from `.env.local`; it does not use `PG_DATA_DIR`.
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=root
DB_PASSWORD=local-password
DB_NAME=davinci
ADMIN_PASSWORD=local-admin-password
```

#### 3. Run Database Setup Script
```bash
node scripts/setup-pg.js
```
If `DB_NAME` already exists, the script validates the required tables and columns first and stops with an explicit error if the schema does not match; it does not silently alter an existing database.

#### 4. Start Development Server
```bash
npm run dev
```
Alternatively, run the complete local startup flow with:
```bash
./localStart.sh
```
Access at `http://localhost:60824`.

#### 5. Production Build
```bash
npm run build
npm start
```

---

## 🎮 Game Rules & Gameplay Flow

1. **User Registration & Login**:
   * Players must register or log in on the homepage. Unauthenticated users cannot create or join rooms.
2. **Create or Join Room**:
   * Logged-in users can create custom rooms (with optional password protection) or join available rooms in the lobby list.
3. **Lobby Waiting & Game Start**:
   * When 2-4 players assemble, the host can click "Start Game" to launch the match. Each player then privately arranges any opening wildcard and confirms their hand; normal turns begin only after everyone has confirmed.
4. **Turn Actions**:
   * **Draw Card**: Draw 1 card from the Black or White deck. Standard cards auto-sort in ascending order (Black left of White). Wildcard Jokers (`-`) can be placed in a chosen slot. Once both decks are empty, turns proceed directly to guessing.
   * **Guess Card**: Click an opponent's hidden card and guess its value (`0`-`11` or `- Wildcard Joker`).
     - **Correct**: Target card is revealed. Player can guess again or pass turn.
     - **Wrong**: As penalty, player's newly drawn card is forcibly revealed, ending the turn.
   * **Surrender & Elimination**: Players with all cards revealed are eliminated. The last survivor wins.
5. **Settlement & Review**:
   * All players' final hands and the match guess leaderboard are disclosed in the game over modal. Click `[Return to Waiting Room (Prepare Next Round)]` to return to the room lobby.
