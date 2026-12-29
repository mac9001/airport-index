# World Airport Index

An open, normalized global aviation reference atlas profiling 100 major international mega-hubs, regional gateways, and extreme mountain, island, and STOL airstrips worldwide. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring a true-scale Runway Scale & Elevation Visualizer, interactive Great-Circle Flight Route Calculator, side-by-side Airport Comparer, eight curated Top 10 lists, and cross-links across the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/airports.sqlite` and `src/data/airports.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset, IATA/ICAO uniqueness, and Haversine great-circle math tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_MEGAMACHINE_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`.

## License
MIT © Maciej (mac9001).
