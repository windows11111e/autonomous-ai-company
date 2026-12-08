# Autonomous AI Company

Complete Virtual Corporate World Powered by Autonomous AI Agents.

## Structure

- `packages/backend` — Node.js + TypeScript + Prisma + PostgreSQL + Socket.io
- `packages/frontend` — React + Three.js + Zustand + Socket.io-client
- `agents/worker.py` — Autonomous Python worker that syncs state to backend
- `docker-compose.yml` — Full stack orchestration

## Quick Start

```bash
# 1. Clone
cd autonomous-ai-company

# 2. Start database
 docker compose up db -d

# 3. Backend
cd packages/backend
npm install
npx prisma generate
npx prisma migrate dev
npm run dev

# 4. Frontend (new terminal)
cd ../frontend
npm install
npm run dev

# 5. Python worker (optional)
cd ../../agents
pip install httpx
python worker.py
```

## CEO Commands

POST `/api/ceo/command` with body `{ "command": "...", "ceoId": "ceo-1" }`

Examples:
- `COO, organize the company to launch a new product.`
- `Find all blocked tasks and resolve them.`
- `Organize an executive meeting.`
- `Give me a report about everything that happened in the company today.`

## Agent States

`IDLE` → `THINKING` → `WORKING` → `COMPLETED` / `BLOCKED`

All state changes are broadcast via WebSocket to the 3D office in real time.

## License
Private — Mahmoud's Autonomous OS.
