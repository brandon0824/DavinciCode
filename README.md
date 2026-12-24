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
  * **Exclusive Admin Dashboard (`/admin`)**: Accessible exclusively by `admin`. Features responsive KPI cards (`2+1` compact grid on mobile), a visual monitoring panel (database pool utilization bar and latency/failure semantic highlights), and user tables displaying Username, Wins/Losses/Total Games, Win Rate %, 15s Heartbeat Online Status (`🟢 Online / ⚪ Offline`), Registration Time, and Last Active Time.
  * **Permission Isolation Guard**: The `admin` user is dedicated to server management and has zero room creation or game battle permissions. Attempting to create or join rooms triggers automatic error prevention.

* **🃏 Private Opening Setup, Black & White Wildcard Jokers (`-` Cards) & Free Position Placement**:
  * **26 Cards Total Deck**: Black 0-11 (12 cards) + White 0-11 (12 cards), plus **1 Black Wildcard Joker `-`** and **1 White Wildcard Joker `-`**.
  * **Private Setup Before the First Turn**: After a match starts, every player privately arranges any opening wildcard and confirms their hand. Opponents receive no hand data during this phase, so readiness timing cannot reveal who drew a wildcard.
  * **Free Slot Placement & Position Adjustments**: Following official DaVinci Code rules, when drawing or holding a Wildcard Joker (`-`), players can **freely choose its insertion slot** anywhere in their hand (far left, between cards, or far right) to trick opponents. Provides interactive "`⇄ Reposition`" controls on hand cards.

* **🏆 Per-Match Guess Leaderboard, Streak Feedback & Result Notifications**:
  * Each successful and failed guess (plus hit accuracy %) is counted for the current match and displayed in the in-room **Guess Leaderboard** and final settlement review.
  * New guess results are shown to all connected players as dual-semantic transient notifications (jade on hit, red on miss) paired with subtle tile flash/shake feedback and a `×N` streak badge; structured event micro-cards (`All / Log / Chat` filters) keep room logs scannable.

* **🏆 Personal Battle History & Global Leaderboard (`/stats`)**:
  * Permanently records player statistics (`total_games`, `total_wins`, `total_losses`) in the `users` table and match details in `match_history`.
  * The `/stats` page features a personal summary banner (SVG win-rate ring + recent 8-match form dots), a **2-1-3 championship podium**, a global leaderboard with win-rate progress bars, and personal match history rows with win/loss accent stripes—fully responsive down to `360px`.

* **🎉 Settlement Modal with Manual Acknowledgment, Particles & Full Hand Disclosure**:
  * Displays a victory/game over modal (with subtle celebratory particles and champagne-gold spotlight for the winner) that reveals **all players' final hand cards and wildcards with staggered 3D flip animations** for full disclosure and review.
  * Auto-redirect is disabled; players return to the room lobby only when clicking `[Return to Room to Prepare Next Round]`.

* **⏰ 30-Second Multiples Inaction Reminder & Turn Progress Bar**:
  * Triggers a timer and subtle 30-second cyclic progress bar (jade → amber → red) during active turns. If inaction exceeds 30s, 60s, 90s..., an animated warning toast and gentle chime alert the player.

* **🎨 3D Tactile Tiles, Dual-Theme Salon Surfaces & Synthesized Audio**:
  * **Dual-Theme Tabletop**: Toggle between deep midnight-emerald velvet (Dark) and warm linen/limestone felt (Light). Obsidian and ivory tiles feature domino extrusion shadows, bevel highlights, colorblind-friendly suit marks (`◆/◇`), `6/9` orientation bars, brushed gold wildcard sheen, 3D flip reveals, and desktop-only pointer micro-tilt highlights.
  * **Lobby & Waiting Room Craft**: Includes an interactive 3D flippable tile showcase and mini visual rule diagrams on the homepage, pulsing room availability with seat dots, spring seating animations, one-click room code copy, rotating tip strip, and count-reactive stacked 3D Black/White draw piles.
  * **Zero-Asset Web Audio Engine**: Synthesizes ceramic taps, tile draws, streak-scaled guess-hit chimes, muted woodblock misses, turn prompts, and a victory arpeggio with a persisted mute toggle in the header.
  * **Pure Fair Manual Deduction**: The `0–11` and `-` guess keypad remains strictly neutral with zero candidate highlighting or automated deduction hints, preserving classic manual DaVinci Code gameplay.
  * **Accessibility & Motion Hygiene**: Wrapped with `MotionConfig reducedMotion="user"`, explicit CSS transition properties only, and `@media (hover: hover)` guards to prevent sticky hover on touch devices.

* **📱 Deep Mobile Adaptation (`360×800` / `390×844`)**:
  * Game room header streamlines mobile controls into three generous `40px` touch targets: `Log & Chat` (with unread count), `Guess Leaderboard`, and a `More` bottom sheet (rules, sound toggle, theme toggle, surrender, and leave) to prevent narrow-screen crowding and accidental taps.
  * Collapses draw piles into a compact remaining-count bar outside the drawing phase to free vertical board space, and surfaces thumb-friendly primary actions (`End Turn` / `Confirm Ready`) directly inside the sticky bottom hand dock.
  * Horizontal tile racks use `snap-x` inertia scrolling without shrinking tile width; all bottom sheets include `overscroll-contain`; the logged-in homepage offers quick mobile tab switching between `Create / Join` and `Lobby Tables`, while the stats podium and admin KPIs (`2+1` grid) stay overflow-free at `360px`.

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
* **Frontend UI & Animations**: React 18, Tailwind CSS, Framer Motion (`reducedMotion`), Lucide React, Web Audio API (zero-dependency synthesized SFX)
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
