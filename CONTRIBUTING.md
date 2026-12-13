# Contributing to CampusQuest

Welcome to **CampusQuest** — an OpenCode project by GeekHaven (Web Development Wing, IIIT Allahabad). Contributors from all colleges and experience levels are welcome!

Please read this guide carefully before claiming an issue or opening a Pull Request.

---

## Mandatory PR Description Rule (Read First)

Every Pull Request description **must** begin on **Line 1** with the exact format:

```text
Issue : #<Issue_Number>
```

* **Valid:** `Issue : #0`, `Issue : #14` (note the single space before and after `:`)
* **Invalid:** `Issue: #14`, `Fixes #14`, `Closes #14`, or blank lines above it

After Line 1, follow the rest of the PR template as required by the issue. **PRs that do not follow this exact first-line format will not be awarded OpenCode points.**

---

## Project Structure

CampusQuest is a `pnpm` monorepo with a shared package and a local Dockerized PostgreSQL database:

```text
campusquest/
├── apps/
│   ├── web/              # Frontend (Vite, React, TypeScript, Tailwind CSS, NES.css, Leaflet, Phaser 3)
│   └── api/              # Backend (Node.js, Fastify, TypeScript, Prisma, Sharp)
├── packages/
│   └── shared/           # Shared Zod schemas, TypeScript types, isOpenAt() hours engine, event bus types
├── assets/               # Pixel art sprites, 8-bit audio SFX, Tiled JSON maps, and ATTRIBUTION.md
├── contributors/         # Onboarding files (<your_github_username>.txt)
└── docker-compose.yml    # Local PostgreSQL 16 container
```

---

## Local Setup

### Prerequisites
* **Git**
* **Node.js** (LTS)
* **pnpm** (`npm install -g pnpm` or `corepack enable`)
* **Docker** (Docker Desktop or Docker Engine with Compose)

### Step-by-Step Setup

1. **Fork and clone the repository**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-github-username>/campusquest.git
   cd campusquest
   git remote add upstream [https://github.com/opencodeiiita/campusquest.git](https://github.com/opencodeiiita/campusquest.git)
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Make sure `DATABASE_URL` matches your Docker Compose Postgres settings and `DEV_AUTH=true` is enabled for local development.

4. **Start PostgreSQL**
   ```bash
   docker compose up -d
   ```

5. **Run database migrations and seed data** *(once Issue #4 is merged)*
   ```bash
   pnpm --filter api exec prisma migrate dev
   pnpm --filter api exec prisma db seed
   ```

6. **Start the development servers**
   ```bash
   # Run both frontend and backend together
   pnpm dev

   # Or run individually
   pnpm dev:web
   pnpm dev:api
   ```

### Useful Root Scripts

Run these before pushing to make sure your PR passes CI:

```bash
pnpm lint        # Run ESLint across workspaces
pnpm typecheck   # Run TypeScript type checks
pnpm test        # Run unit tests
pnpm build       # Verify production build
```

---

## Issue Labels, Points & Claim Rules

### Points Tiers

| Tier | Points | Typical Scope |
| :--- | :--- | :--- |
| **Onboarding** | 10 | Forking, local setup, registering in `contributors/` |
| **Level 1 (L1)** | 20 | UI components, design tokens, docs, pixel art sprites, 8-bit audio, unit tests |
| **Level 2 (L2)** | 30 | Full-stack features, API routes, map filters, mini-games, state |
| **Level 3 (L3)** | 50 | Moderation queue, Phaser boilerplate, portal zones, leaderboards |

### Claiming Issues

| Label | Rule |
| :--- | :--- |
| `open-for-all` | Anyone can submit a valid PR directly without claiming first (used for onboarding and asset batches). |
| `first-come-first-serve` | Comment on the issue to claim it and **wait for a maintainer to assign you** before opening a PR. |
| `competitive` | Multiple contributors may submit PRs before the posted submission window closes; the cleanest, best-tested PR wins the points. |
| `good-first-issue` | Beginner-friendly tasks with minimal backend setup. |
| `skilled` | Requires prior experience with full-stack APIs, Prisma, Leaflet, Sharp, or Phaser 3. |

* **48-Hour Inactivity Rule:** If you claim an L2 or L3 issue and do not post a progress update or open a draft PR within 48 hours, the issue will be unassigned.

---

## Pull Request Workflow

1. **Sync your fork with `upstream`** before starting any new issue:
   ```bash
   git checkout main
   git pull upstream main
   ```

2. **Create a dedicated branch** for your issue:
   ```bash
   git checkout -b feat/issue-<number>-short-description
   ```

3. **Keep changes scoped and modular:**
   * **One issue per Pull Request.** Do not bundle unrelated fixes or refactors.
   * Keep feature code inside its assigned folder under `apps/web/src/features/` or `apps/api/src/modules/` to prevent merge conflicts.
   * Do not modify protected shared files (`packages/shared/**` or `apps/api/prisma/schema.prisma`) unless your assigned issue explicitly requires it.

4. **Verify locally:**
   Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before committing.

5. **Open your Pull Request:**
   * Start Line 1 of the PR description with `Issue : #<Issue_Number>`.
   * Fill out every section of the PR template.
   * **Attach screenshots or a short screen recording/GIF** for any UI, map, or Phaser game change.
   * Ensure all GitHub Actions CI checks are green before requesting review.

---

## Asset Contribution Guidelines

If you submit sprites (`assets/sprites/`), sound effects (`assets/audio/`), or Tiled maps/tilesets (`assets/tiles/`):

* Use **original work** or **CC0 / open-licensed** assets only.
* Update `assets/ATTRIBUTION.md` in the same PR with the asset name, author/source, and license.
* Keep audio SFX lightweight (under 50 KB per file in MP3/OGG format) and sprites crisp at 16x16 resolution where specified.

---

## Need Help?

Stuck on setup, unsure about an architecture detail, or want to confirm an approach before coding? Ask in the **CampusQuest** channel on the **OpenCode Discord server**.
