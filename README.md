# CampusQuest: Jhalwa Edition

A gamified local survival guide for IIIT Allahabad and Jhalwa that pairs an interactive Leaflet food and essentials map with a retro 2D campus explorer. Built for OpenCode by GeekHaven (Web Development Wing).

## What It Does

- **Interactive Map and Eats Directory:** Filter campus and Jhalwa food spots, chai stalls, and local services by budget, rating, category, and live IST timings (including overnight "Open at 3 AM" stalls).
- **Community-Driven via Frontend UI:** Students drop pins to submit new spots, upload photos, write reviews, add campus lore, and suggest trivia questions directly in the app. All submissions go through moderator approval.
- **Retro 2D Campus Explorer:** Walk an 8-bit IIITA campus and cross the Main Gate into Jhalwa using Phaser 3, where approved map spots spawn as interactive NPCs with live prices, ratings, and night lighting.
- **XP, Quests, Badges, and Mini-Games:** Earn XP for approved scouting, complete quests, unlock badges, and compete in the Rs. 150 Challenge and Campus Trivia leaderboards.

## Tech Stack

| Layer | Stack |
| :--- | :--- |
| Frontend | Vite, React, TypeScript, Tailwind CSS, NES.css |
| Map and 2D Game | Leaflet (OpenStreetMap), Phaser 3, Tiled JSON maps, Howler.js |
| Backend | Node.js, Fastify, TypeScript, Zod |
| Database | PostgreSQL 16 (Local Docker), Prisma ORM |
| Auth and Media | GitHub/Google OAuth + `DEV_AUTH=true` local switcher, Sharp (WebP + EXIF stripping) |