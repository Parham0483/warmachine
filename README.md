# WARMACHINE — WAR INTEL LIVE

A production-ready, real-time war intelligence dashboard featuring an interactive 3D globe with live incident spikes, multi-source confidence scoring, and WebSocket-powered updates.

## Features

- **Interactive 3D Globe** — WebGL Earth with glowing incident spikes that grow taller with confidence
- **Live Multi-Source Aggregation** — RSS feeds (Reuters, BBC, Al Jazeera, AP, Guardian) + NewsAPI + GDELT
- **Confidence Scoring Engine** — 4-factor algorithm: source diversity, tier weighting, temporal clustering, GDELT corroboration
- **Real-Time WebSocket** — Socket.io pushes new/updated incidents instantly to all clients
- **Breaking Alert System** — Full-width banner + browser push notification for high-confidence incidents
- **Timeline Scrubber** — Replay historical incident state across 30 days
- **Glassmorphism UI** — Cinematic military command center aesthetic with scanlines and glow effects

## Quick Start (Docker)

```bash
# 1. Clone and enter the project
cd warmachine

# 2. Copy and fill in your API keys
cp .env.example .env
# Edit .env — only ANTHROPIC_API_KEY and NEWSAPI_KEY need values (both optional for demo)

# 3. Launch the full stack
docker-compose up --build

# 4. Open your browser
open http://localhost:5173
```

The database will auto-migrate and seed 20 realistic mock incidents across 7 conflict zones on first boot.

## Local Development (no Docker)

### Prerequisites
- Node.js 20+
- PostgreSQL 15
- Redis 7

### Backend

```bash
cd backend
npm install

# Set up your .env (see .env.example)
export DATABASE_URL=postgresql://waruser:warpass@localhost:5432/warintel
export REDIS_URL=redis://localhost:6379

# Push schema and seed
npm run db:setup

# Start dev server (hot reload)
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

## API Keys

| Key | Source | Required? |
|-----|--------|-----------|
| `NEWSAPI_KEY` | https://newsapi.org | Optional — enables NewsAPI source |
| `OPENCAGE_API_KEY` | https://opencagedata.com | Optional — improves geocoding |
| `ANTHROPIC_API_KEY` | https://anthropic.com | Optional — enables AI summaries |

GDELT and all RSS feeds are free with no keys required. The app works fully with seed data out of the box.

## Architecture

```
warmachine/
├── frontend/          React + Vite + Three.js
│   └── src/
│       ├── components/  Globe3D, IncidentSpike, StatsHUD, etc.
│       ├── store/       Zustand global state
│       ├── hooks/       useSocket, useIncidents
│       └── types/       Shared TypeScript types
├── backend/           Node.js + Express + Socket.io
│   └── src/
│       ├── aggregator/  RSS poller, GDELT client, NewsAPI, geocoder
│       ├── validation/  Confidence engine, deduplicator, NLP extractor
│       ├── api/         REST endpoints + WebSocket handlers
│       └── db/          Prisma schema + seed data
└── docker-compose.yml  Full stack: app + frontend + postgres + redis
```

## Confidence Scoring

```
Score = SOURCE_DIVERSITY (max 40) + TIER_WEIGHT (max 30) + TEMPORAL_CLUSTERING (max 20) + GDELT_BONUS (10)

Tier 1 (Reuters, AP):       10 pts each
Tier 2 (BBC, Guardian, AJ): 7 pts each
Tier 3 (others):            4 pts each

Breaking = score > 85 AND 3+ Tier-1 sources
```

## WebSocket Events

```typescript
// Server → Client
socket.on('incident:new', incident)       // New validated incident
socket.on('incident:updated', incident)   // Confidence score changed
socket.on('incident:breaking', incident)  // Crossed breaking threshold
socket.on('ticker:headline', headline)    // Raw headline for bottom bar
socket.on('stats:update', stats)          // Live counter refresh

// Client → Server
socket.emit('subscribe:all')              // Receive all events
socket.emit('subscribe:region', code)     // Filter by region
```

## Color Reference

| Event Type | Color |
|-----------|-------|
| Airstrike | `#FF2D20` Red |
| Missile | `#FF6B00` Orange |
| Explosion | `#FFB800` Amber |
| Ground | `#A855F7` Purple |
| Naval | `#00B4D8` Cyan |
| Ceasefire | `#22C55E` Green |
| Unknown | `#94A3B8` Slate |

## Docker Commands

```bash
docker-compose up -d          # Start in background
docker-compose logs -f app    # Watch backend logs
docker-compose restart app    # Restart backend
docker-compose down -v        # Stop and wipe volumes
```

---

**WARMACHINE** — Built with Claude Code
