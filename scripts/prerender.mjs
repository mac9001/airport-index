import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://airportindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'airports.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtLength(m) {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US')} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtPax(millions) {
  if (millions >= 1) return `${millions.toFixed(1)}M / yr`;
  return `${Math.round(millions * 1000).toLocaleString('en-US')}k / yr`;
}

function fmtCoords(lat, lon) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const tiersMap = new Map(data.hubTiers.map((t) => [t.id, t]));
const runwayClassesMap = new Map(data.runwayClasses.map((rc) => [rc.id, rc]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));

const LIST_ROUTES = [
  ['busiest-passenger-hubs', 'Busiest Passenger Mega-Hubs — Top 10 World Airports'],
  ['longest-runways', 'Longest Commercial Runways — Top 10 World Airports'],
  ['highest-elevation', 'Highest-Elevation Airports — Top 10 High-Altitude Airfields'],
  ['shortest-extreme-strips', 'Shortest & Most Extreme Strips — Top 10 STOL Airfields'],
  ['multi-runway-complexes', 'Multi-Runway Complexes — Top 10 Airfield Capacity'],
  ['busiest-us-gateways', 'Busiest US Gateways — Top 10 United States Airports'],
  ['top-european-hubs', 'Top European Connecting Hubs — Top 10 Europe Airports'],
  ['asia-middle-east-hubs', 'Asia-Pacific & Middle East Super-Hubs — Top 10 Airports'],
];

const routes = [
  {
    path: '/',
    title: 'World Airport Index — Global Aviation Atlas, Runways & Route Calculator',
    description: `Explore ${data.counts.airports} major international mega-hubs and iconic extreme airports across ${data.counts.countries} countries with IATA/ICAO data, Runway Scale visualizers, and a Great-Circle Route Calculator.`,
  },
  {
    path: '/airports/',
    title: 'All 100 World Airports — IATA, ICAO & Runway Directory | Airport Index',
    description: `Filter and sort all ${data.counts.airports} world airports by IATA/ICAO code, region, hub tier, runway class, founding era, passenger traffic, runway length, and elevation.`,
  },
  {
    path: '/compare/',
    title: 'Compare Airports & Great-Circle Flight Route Calculator | Airport Index',
    description: 'Calculate exact Haversine great-circle distances (km, mi, NM), block flight times across 3 aircraft cruise profiles, and side-by-side runway/capacity comparisons for any two airports.',
  },
  {
    path: '/lists/',
    title: 'Top 10 World Airport Lists — Busiest Hubs, Longest Runways & Extreme Strips',
    description: 'Eight curated Top 10 aviation rankings spanning busiest passenger hubs, longest runways, highest-elevation airfields, shortest STOL strips, and multi-runway complexes.',
  },
  {
    path: '/about/',
    title: 'About World Airport Index — Methodology, Data & Aviation Tools',
    description: 'How World Airport Index compiles its normalized 100-airport SQLite atlas, Runway Scale Visualizer, and Great-Circle Flight Route Calculator.',
  },
  {
    path: '/contact/',
    title: 'Contact World Airport Index — Corrections & Airfield Updates',
    description: 'Submit runway updates, ACI passenger revisions, or airfield corrections for World Airport Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — World Airport Index',
    description: 'Privacy Policy for World Airport Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — World Airport Index',
    description: 'Terms of Use and non-operational aviation disclaimer for World Airport Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Airport Index`,
    description: `Explore the ${title} ranking derived from World Airport Index’s normalized database of ${data.counts.airports} global airports.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Airports — World Airport Index`,
    description: r.description,
  });
}

for (const t of data.hubTiers) {
  routes.push({
    path: `/hub-tiers/${t.id}/`,
    title: `${t.name} Airports — World Airport Index`,
    description: t.description,
  });
}

for (const rc of data.runwayClasses) {
  routes.push({
    path: `/runway-classes/${rc.id}/`,
    title: `${rc.name} Runway Airports — World Airport Index`,
    description: rc.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Airports — World Airport Index`,
    description: e.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Airports — IATA, ICAO & Runway Specs | Airport Index`,
    description: `Profiled major hubs and notable commercial airports in ${co.name} with IATA/ICAO codes, runway dimensions, elevation metrics, and interactive route maps.`,
  });
}

for (const a of data.airports) {
  const region = regionsMap.get(a.region_id);
  const tier = tiersMap.get(a.hub_tier_id);
  const rc = runwayClassesMap.get(a.runway_class_id);
  const era = erasMap.get(a.era_id);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `What are the IATA and ICAO codes for ${a.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${a.name} uses the 3-letter IATA code ${a.iata} and the 4-letter ICAO code ${a.icao}. It serves ${a.city}, ${a.country_name} (${region?.name ?? a.region_name}) at ${fmtCoords(a.lat, a.lon)}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How long is the longest runway at ${a.iata} and how many runways does it operate?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${a.name} operates ${a.runways_count} runway${a.runways_count === 1 ? '' : 's'}, with its longest runway measuring ${fmtLength(a.longest_runway_m)}—ranking #${a.runway_rank} globally (${rc?.name ?? a.runway_class_id}).`,
      },
    },
    {
      '@type': 'Question',
      name: `How many passengers use ${a.name} each year?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Recent traffic figures place ${a.name} at approximately ${fmtPax(a.annual_passengers_m)} across ${a.terminals_count} primary passenger terminal${a.terminals_count === 1 ? '' : 's'}, ranking #${a.passenger_rank} globally (${tier?.name ?? a.hub_tier_id}). Key airlines include ${a.hub_airlines}.`,
      },
    },
    {
      '@type': 'Question',
      name: `What is ${a.iata}’s airfield elevation?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Airfield elevation sits at ${fmtLength(a.elevation_m)} (#${a.elevation_rank} highest in the atlas).`,
      },
    },
    {
      '@type': 'Question',
      name: `When did ${a.name} open and what makes its engineering notable?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${a.name} opened in ${a.opened_year} (${era?.name ?? a.era_id}). ${a.engineering_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `What defines day-to-day flight operations at ${a.iata}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: a.operations_note,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Airport Index', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: region?.name ?? a.region_name,
      item: `${SITE_URL}/regions/${a.region_id}/`,
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: a.country_name,
      item: `${SITE_URL}/countries/${a.country_id}/`,
    },
    {
      '@type': 'ListItem',
      position: 4,
      name: `${a.iata} · ${a.name}`,
      item: `${SITE_URL}/airports/${a.id}/`,
    },
  ];

  routes.push({
    path: `/airports/${a.id}/`,
    title: `${a.name} (${a.iata}/${a.icao}) — Runways, Map & Route Calculator | Airport Index`,
    description: `${a.name} (${a.iata}/${a.icao}) in ${a.city}, ${a.country_name}: ${a.runways_count} runways (longest ${a.longest_runway_m} m), elev ${a.elevation_m} m, ${fmtPax(a.annual_passengers_m)}. ${a.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Airport',
            name: a.name,
            iataCode: a.iata,
            icaoCode: a.icao,
            description: a.summary,
            url: `${SITE_URL}/airports/${a.id}/`,
            address: {
              '@type': 'PostalAddress',
              addressLocality: a.city,
              addressCountry: a.country_iso2,
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: a.lat,
              longitude: a.lon,
              elevation: a.elevation_m,
            },
            sameAs: a.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${a.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
