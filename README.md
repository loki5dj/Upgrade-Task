# UpgradeTask API

API service built with Express.js, Knex, and PostgreSQL that lets people invite others, purchase fixed packages, and receive referral bonuses. Direct bonuses (10 %) are paid immediately to a purchaser's inviter, while team bonuses (5 %) are scheduled one hour after each purchase for every ancestor in the inviter tree.

## Prerequisites

- Node.js 18+
- PostgreSQL 13+
- Redis 6+ (can run via WSL)
- npm (bundled with Node)

## Redis via WSL

1. In an elevated PowerShell window run `wsl --install`, reboot, then open Ubuntu.
2. Inside the WSL terminal install and start Redis:
   ```bash
   sudo apt update
   sudo apt install redis-server -y
   sudo service redis-server start
   redis-cli ping  # should print PONG
   ```
3. Keep the WSL console open (or restart the service when needed) while the API and worker run. Express connects to `127.0.0.1:6379` (the defaults in `.env`).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `env.sample` to `.env` and adjust DB + Redis credentials (example local setup):
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=123
   DB_NAME=upgradetask
   PORT=3000
   TEAM_BONUS_DELAY_MINUTES=60
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379
   ```
3. Create the target PostgreSQL database (matches `DB_NAME`).
4. Run migrations and seed the static products:
   ```bash
   npm run migrate
   npm run seed
   ```
5. Start the API (PowerShell/VS Code terminal):
   ```powershell
   npm run dev
   ```
6. In another terminal start the BullMQ worker (Redis in WSL must already be running):
   ```powershell
   npm run worker:bonuses
   ```

## Data Model

- `users`: stores members; `parent_id` builds the inviter/upline tree.
- `products`: seeded with “Package 1 (100.00)” and “Package 2 (500.00)”.
- `purchases`: records each package purchase snapshotting price.
- `bonuses`: contains both direct and team bonuses with scheduled/paid status.

## API Overview

Base URL defaults to `http://localhost:3000`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/users` | Create a user `{ name, email, inviterId? }`. |
| `GET` | `/users` | List users. |
| `GET` | `/users/:id` | Fetch a single user. |
| `GET` | `/users/:id/bonuses` | List bonuses earned by a user. |
| `GET` | `/products` | List available packages. |
| `POST` | `/purchases` | Create purchase `{ userId, productId }`; pays direct bonus immediately and schedules team bonuses for full upline. |
| `GET` | `/bonuses` | List all bonuses. |
| `POST` | `/bonuses/process-team` | Pays any due team bonuses (meant for cron/worker to run at least hourly). |

All responses are JSON. Authentication/authorization is intentionally omitted per requirements.

## Bonus Processing Flow

1. Purchases check the inviter tree (parent, grandparent, …).
2. Inviter gets a direct bonus instantly (`status=paid`).
3. Each ancestor receives a scheduled bonus one hour in the future.
4. The BullMQ worker (`npm run worker:bonuses`) schedules one job per team bonus and pays it exactly after `TEAM_BONUS_DELAY_MINUTES`. `POST /bonuses/process-team` stays as a manual fallback/diagnostic endpoint (you can send `referenceDate` to fast-forward time).

## Testing the Delay / Manual Trigger

To simulate time passing, call the endpoint and include a `referenceDate`:

```bash
curl -X POST http://localhost:3000/bonuses/process-team \
  -H "Content-Type: application/json" \
  -d '{"referenceDate":"2025-01-25T12:00:00Z"}'
```

## Background Worker (BullMQ + Redis)

- Start: `npm run worker:bonuses` (in a separate terminal after Redis in WSL and `npm run dev` are running).
- Behavior: listens to the `team-bonuses` queue and executes each job the moment `scheduled_at` occurs, so every team bonus is paid exactly N minutes after purchase.
- Config: reads `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `TEAM_BONUS_DELAY_MINUTES` from `.env`. For faster testing set `TEAM_BONUS_DELAY_MINUTES=2`.
- Logs: every paid bonus is printed in the worker console; failed jobs remain in BullMQ for retry/debugging.

## Assumptions

- Emails are unique identifiers for users.
- Products are static (seeded) and have no management endpoints.
- Team bonuses are paid by the worker or manual fallback endpoint.
- Decimal columns use two digits of precision.



