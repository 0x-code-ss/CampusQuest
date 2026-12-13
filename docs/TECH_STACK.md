# CampusQuest tech stack

After [local setup](../README.md#local-setup), open `http://localhost:5173`.
If all you see is **CampusQuest: Jhalwa Edition**, you're in the right place.
The map and game in the README are still planned.

For your first issue, you can skip straight to the part you're working on.

## Where to start

| What are you trying to do?                       | Section                                            |
| ------------------------------------------------ | -------------------------------------------------- |
| Find out where the heading comes from            | [How the Stack Connects](#how-the-stack-connects)  |
| Run the apps or check your changes               | [Monorepo & Tooling](#monorepo--tooling)           |
| Change how a page looks                          | [Frontend & Retro UI](#frontend--retro-ui)         |
| Put a stall on the map or in Explore             | [Map & 2D Game Layer](#map--2d-game-layer)         |
| Work on sign-in, moderation or photo uploads     | [Backend & Security](#backend--security)           |
| Find a stall's prices or work out when it's open | [Database & Shared Logic](#database--shared-logic) |

## How the Stack Connects

Open [`App.tsx`](../apps/web/src/App.tsx). The heading says `{APP_NAME}`,
so where's the actual text? Follow the `@campusquest/shared` import to
[`packages/shared/src/index.ts`](../packages/shared/src/index.ts).

Now open `http://localhost:5173/health` with both apps running. You'll see
the same name in the `app` field. The [API](../apps/api/src/app.ts) imports
`APP_NAME` from that same file.

```text
apps/web  -- HTTP -->  apps/api  -- Prisma -->  PostgreSQL 16 (Docker)
    ^                      ^
    |                      |
    +-- packages/shared ---+
```

Only the API talks to the database. To check that connection, add `/db` to
the URL. [Vite forwards the request](../apps/web/vite.config.ts) to the API on
port `3001`, where Fastify asks Prisma to run a tiny SQL query, `SELECT 1`.
If `/health` works but `/health/db` returns `503`, check whether PostgreSQL is running.

## Monorepo & Tooling

The web app, API and shared package live in one repository (a monorepo).
They're linked through a [pnpm workspace](https://pnpm.io/workspaces)
defined in [`pnpm-workspace.yaml`](../pnpm-workspace.yaml). In either app's
`package.json`, `"@campusquest/shared": "workspace:*"` means “use the copy in this repo.”

Run `pnpm dev` from the top-level `CampusQuest` folder to start both apps.
If you're only changing the layout, `pnpm dev:web` is enough. For the API
alone, use `pnpm dev:api`.

[TypeScript](https://www.typescriptlang.org/tsconfig/strict.html) checks all three
packages with the same [strict settings](../tsconfig.base.json). For example,
if you try to read `items[0].priceInr`, TypeScript will remind you that a
new stall's menu might still be empty.

### Before you open a pull request

[GitHub Actions](https://docs.github.com/en/actions) runs these checks on pull
requests to `main` and pushes to `main`. You can run them locally too:

```sh
pnpm db:validate
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

In order, the [CI workflow](../.github/workflows/ci.yml) checks the database
schema, runs [ESLint](https://eslint.org/docs/latest/) and TypeScript, runs
unit tests with [Vitest](https://vitest.dev/guide/) and builds the project.

## Frontend & Retro UI

Try a small edit in [`App.tsx`](../apps/web/src/App.tsx). Change `p-6` to
`p-2` on the `<main>` element and save. The heading should move closer to the
corner. You've just reduced the padding with a [Tailwind CSS](https://tailwindcss.com/docs/responsive-design)
class. Undo the edit when you're done.

[Vite](https://vite.dev/guide/) handles that quick update in the browser and
bundles the app for production. The `App` function you just edited is a
[React](https://react.dev/learn) component, a reusable piece of the page.

The five planned tabs can reuse components like a place card. Tailwind
handles different screen sizes, while [NES.css](https://nostalgic-css.github.io/NES.css/)
will give buttons and panels 8-bit borders to match the pixel font. Shared
colour names (design tokens) let all five tabs switch from day to night together.

## Map & 2D Game Layer

Say you're adding a chai stall near Main Gate. The two planned views need
different coordinates for the same stall.

### Finding a place on the map

On the street map, the pin goes at `Place.latitude` and `Place.longitude`.
[OpenStreetMap](https://wiki.openstreetmap.org/wiki/Using_OpenStreetMap)
provides the roads and buildings around IIIT Allahabad and Jhalwa.
[Leaflet](https://leafletjs.com/examples/quick-start/) lets you pan, zoom
and jump straight to Jhalwa. [React Leaflet](https://react-leaflet.js.org/docs/start-introduction/)
lets you write the stall's category marker and its popup with hours and
prices as React components.

### Walking up to the same stall

In Explore, the campus is a grid of small squares called tiles.
[Tiled](https://doc.mapeditor.org/en/stable/reference/json-map-format/) is
the editor for drawing paths, walls and buildings on that grid. It exports
the layout as JSON.

[Phaser 3](https://docs.phaser.io/api-documentation/3.90.0/class/physics-arcade-arcadephysics)
is the game engine that loads the layout inside the Explore tab. Its Arcade
Physics system keeps the player from walking through walls. Phaser also
changes the lighting at night and adds stalls and non-player characters
(NPCs) as places get approved.

If the pin looks right but the vendor is standing inside a wall, check
`Npc.tileX` and `Npc.tileY`. Moving the pin won't move the vendor.

[Howler.js](https://github.com/goldfire/howler.js) plays the short 8-bit sound
effects. It can mute them all at once. The web app remembers that choice
so the sound stays off after a refresh.

## Backend & Security

[Node.js](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs)
runs the server. [Fastify](https://fastify.dev/docs/latest/Reference/Routes/)
matches requests to functions called route handlers. For a short example,
find `/health` in [`apps/api/src/app.ts`](../apps/api/src/app.ts). Its handler
returns the data you saw in the browser.

The web app and API run on different ports. If the browser calls the API
directly, the [CORS plugin](https://github.com/fastify/fastify-cors) tells it
which sites can read the response. For local development, `CORS_ORIGIN`
defaults to `http://localhost:5173`.

### Sign-in and permissions (planned)

Want to submit a stall as a student and then see what a moderator sees?
[`DEV_AUTH=true`](../.env.example) will let you switch accounts locally.
It's only for development.

Normally, you'll sign in through [GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
or [Google](https://developers.google.com/identity/protocols/oauth2/web-server)
using OAuth. A session cookie keeps you signed in. The [`HttpOnly`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#httponly)
flag keeps page scripts from reading the cookie.

Students can submit a place, but only moderators can approve it. Hiding the
Approve button isn't enough. A [Fastify hook](https://fastify.dev/docs/latest/Reference/Hooks/)
checks the session and `Profile.role` before the approval code runs.
The plan is to group REST routes by feature in `apps/api/src/modules/` and
use [Helmet](https://github.com/fastify/fastify-helmet) to add security headers
to responses.

### Photo uploads (planned)

Renaming a file to `chai.jpg` doesn't make it a photo. The API will check
the bytes that identify the file type, called **magic bytes**.
[Sharp](https://sharp.pixelplumbing.com/api-output/) will resize accepted
photos, convert them to WebP and strip EXIF metadata, including any GPS
coordinates saved by the camera.

## Database & Shared Logic

To find the price of chai, search for `model PlaceItem` in
[`schema.prisma`](../apps/api/prisma/schema.prisma). Each menu item has a
`priceInr` and a `placeId` linking it to a stall. The map popup and the game
can both read the price from that one record.

[PostgreSQL 16](https://www.postgresql.org/docs/16/) is the database for
places, opening hours, menus, campus lore, trivia, quests, badges and
experience points (XP). You don't need to install PostgreSQL separately.
`docker compose up -d` tells [Docker Compose](https://docs.docker.com/compose/)
to start it in a container using [this configuration](../docker-compose.yml).

[Prisma ORM](https://www.prisma.io/docs/orm/v6) reads the schema and generates
the TypeScript client the API uses to query PostgreSQL. Three terms you'll
see in upcoming database issues:

- A [migration](https://www.prisma.io/docs/orm/v6/prisma-migrate/getting-started)
  is a set of SQL changes, like adding a column for the price.
- A [seed script](https://www.prisma.io/docs/orm/v6/prisma-migrate/workflows/seeding)
  (`seed.ts`) adds sample data for local testing. If the issue says it should
  be **idempotent**, running it twice shouldn't give you two copies of the stall.
- An [atomic transaction](https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions)
  saves related changes together. If adding an entry to the XP ledger
  (`XpEvent`) fails, the player's total (`Profile.xp`) shouldn't increase.

### What belongs in the shared package?

At the moment, `packages/shared` just exports `APP_NAME`. Here's where sharing
code will help as more features are added:

- **Is the stall still open?** Say it opens at 10 PM on Monday and closes at
  3 AM on Tuesday. At 1 AM on Tuesday, looking at Tuesday's hours alone would
  miss it. The planned `isOpenAt()` function will check Monday's `PlaceHour`
  row for `crossesMidnight` and use Indian Standard Time (IST) in both apps.
- **Is the price valid?** [Zod](https://v3.zod.dev/) checks incoming values.
  The [API](../apps/api/src/index.ts) already uses it to check the port number.
  A shared Zod schema would let the React form and the Fastify route check a
  price against the same rules and get their TypeScript type from `z.infer`.
- **Which menu should open?** When you talk to a vendor, Phaser can send
  React the stall's `placeId`. A typed event bus lets them exchange messages.
  The shared types spell out each event's name and the data it carries.
