# AGENTS.md: World Airport Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 major & iconic world airports across all six inhabited continents. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`).
- Package & Worker name: `airport-index`
- Hub id: `airports`
- Default `SITE_URL`: `https://airportindex.mainindex.fun`
- Target R2 bucket: `airport-index-media` (proposed CDN: `https://airport.mainindex.fun`, gated by `VITE_MEDIA_URL` in `src/lib/media.ts` so zero broken `<img>`/`<video>` tags render prior to provisioning).

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`Airport`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `regions.csv` (7), `hub_tiers.csv` (4), `runway_classes.csv` (4), `eras.csv` (5), `countries.csv` (56), `airports.csv` (100 ranked airports with unique IATA/ICAO codes), and `airport_crosslinks.csv` (links to Landmark Index, Bridge Index, Megamachine Index, and Mountain Index). `scripts/build-db.mjs` enforces foreign keys, unique `iata`/`icao`, and `CHECK` constraints via Node 22 `node:sqlite`.

## Env
Build-time env: `SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_MEGAMACHINE_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`. About, Contact, Privacy, and Terms pages are included for AdSense readiness.
