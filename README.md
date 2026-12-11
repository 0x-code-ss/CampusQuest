# CampusQuest: Jhalwa Edition

A gamified local survival guide for IIIT Allahabad and Jhalwa that pairs an interactive Leaflet food and essentials map with a retro 2D campus explorer. Built for OpenCode by GeekHaven (Web Development Wing).

## What It Does

- **Interactive Map and Eats Directory:** Filter campus and Jhalwa food spots, chai stalls, and local services by budget, rating, category, and live IST timings (including overnight "Open at 3 AM" stalls).
- **Community-Driven via Frontend UI:** Students drop pins to submit new spots, upload photos, write reviews, add campus lore, and suggest trivia questions directly in the app. All submissions go through moderator approval.
- **Retro 2D Campus Explorer:** Walk an 8-bit IIITA campus and cross the Main Gate into Jhalwa using Phaser 3, where approved map spots spawn as interactive NPCs with live prices, ratings, and night lighting.
- **XP, Quests, Badges, and Mini-Games:** Earn XP for approved scouting, complete quests, unlock badges, and compete in the Rs. 150 Challenge and Campus Trivia leaderboards.

## Tech Stack

| Layer           | Stack                                                                               |
| :-------------- | :---------------------------------------------------------------------------------- |
| Frontend        | Vite, React, TypeScript, Tailwind CSS, NES.css                                      |
| Map and 2D Game | Leaflet (OpenStreetMap), Phaser 3, Tiled JSON maps, Howler.js                       |
| Backend         | Node.js, Fastify, TypeScript, Zod                                                   |
| Database        | PostgreSQL 16 (Local Docker), Prisma ORM                                            |
| Auth and Media  | GitHub/Google OAuth + `DEV_AUTH=true` local switcher, Sharp (WebP + EXIF stripping) |

## Monorepo Structure

```text
.
├── apps/
│   ├── web/              # React + Vite + TypeScript + Tailwind CSS frontend
│   └── api/              # Fastify + TypeScript + Prisma REST API
├── packages/
│   └── shared/           # Shared types, schemas, and utilities
├── assets/
│   └── ATTRIBUTION.md    # Third-party sprite, audio, font, and tile attributions
├── contributors/         # OpenCode contributor profiles (Issue #0)
├── docker-compose.yml    # Local PostgreSQL 16 service
└── .env.example          # Environment variable template
```

## Getting Started

### Prerequisites

- **Node.js** `>= 20` (Corepack enabled for `pnpm`)
- **pnpm** `>= 9` (`corepack enable`)
- **Docker** & **Docker Compose**

### Local Setup

1. **Clone and configure environment variables:**

   ```bash
   cp .env.example .env
   # Prisma CLI reads apps/api/.env directly when run inside apps/api:
   cp .env.example apps/api/.env
   ```

2. **Start the local PostgreSQL 16 database:**

   ```bash
   docker compose up -d
   ```

3. **Install dependencies (also generates Prisma Client):**

   ```bash
   pnpm install
   ```

4. **Start development servers:**

   ```bash
   # Run both web and api concurrently
   pnpm dev

   # Or run individually
   pnpm dev:web   # http://localhost:5173
   pnpm dev:api   # http://localhost:3001
   ```

## Scripts

| Command            | Description                                             |
| :----------------- | :------------------------------------------------------ |
| `pnpm dev`         | Run `apps/web` and `apps/api` concurrently              |
| `pnpm dev:web`     | Start Vite frontend dev server                          |
| `pnpm dev:api`     | Start Fastify API dev server with watch mode            |
| `pnpm lint`        | Run ESLint across all workspace packages                |
| `pnpm format`      | Format code with Prettier                               |
| `pnpm typecheck`   | Run TypeScript strict type checking across all packages |
| `pnpm test`        | Run Vitest suites across all packages                   |
| `pnpm build`       | Build `packages/shared`, `apps/api`, and `apps/web`     |
| `pnpm db:validate` | Validate `apps/api/prisma/schema.prisma`                |
| `pnpm db:generate` | Regenerate Prisma Client                                |

## Contributing

- New contributors can start with Issue `#0` in `contributors/`.
- Changes to `packages/shared/**` and `apps/api/prisma/schema.prisma` require maintainer review via [`.github/CODEOWNERS`](.github/CODEOWNERS).
- Log every external sprite, tileset, font, or sound effect in [`assets/ATTRIBUTION.md`](assets/ATTRIBUTION.md).
- Ensure `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass before opening a PR.

## License

Licensed under the [MIT License](LICENSE).
