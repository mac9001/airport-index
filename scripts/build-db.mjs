// Builds db/airports.sqlite (foreign keys, unique IATA/ICAO + CHECK constraints enforced)
// and src/data/airports.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r, idx) => {
    if (r.length !== head.length) {
      throw new Error(`CSV column count mismatch on data row ${idx + 2}: expected ${head.length}, got ${r.length} (${JSON.stringify(r)})`);
    }
    return Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']));
  });
}

function expectedRunwayClass(meters) {
  if (meters >= 4000) return 'super-long';
  if (meters >= 3200) return 'heavy-widebody';
  if (meters >= 2400) return 'standard-jet';
  return 'short-stol';
}

function expectedEra(year) {
  if (year < 1945) return 'pioneer';
  if (year <= 1969) return 'jet-age';
  if (year <= 1994) return 'widebody-era';
  if (year <= 2014) return 'mega-hub-era';
  return 'next-gen';
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/airports.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE hub_tiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE runway_classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE airports (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  iata TEXT NOT NULL UNIQUE CHECK (length(iata) = 3 AND iata = upper(iata)),
  icao TEXT NOT NULL UNIQUE CHECK (length(icao) = 4 AND icao = upper(icao)),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  elevation_m INTEGER NOT NULL CHECK (elevation_m BETWEEN -100 AND 5000),
  runways_count INTEGER NOT NULL CHECK (runways_count >= 1 AND runways_count <= 12),
  longest_runway_m INTEGER NOT NULL CHECK (longest_runway_m >= 350 AND longest_runway_m <= 6000),
  terminals_count INTEGER NOT NULL CHECK (terminals_count >= 1 AND terminals_count <= 15),
  annual_passengers_m REAL NOT NULL CHECK (annual_passengers_m > 0),
  opened_year INTEGER NOT NULL CHECK (opened_year BETWEEN 1900 AND 2030),
  hub_airlines TEXT NOT NULL,
  hub_tier_id TEXT NOT NULL REFERENCES hub_tiers(id),
  runway_class_id TEXT NOT NULL REFERENCES runway_classes(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  region_id TEXT NOT NULL REFERENCES regions(id),
  country_id TEXT NOT NULL REFERENCES countries(id),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  engineering_note TEXT NOT NULL,
  operations_note TEXT NOT NULL
);
CREATE TABLE airport_crosslinks (
  airport_id TEXT NOT NULL REFERENCES airports(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('landmark', 'bridge', 'megamachine', 'mountain')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (airport_id, target_site, target_slug)
);
`);

const tables = [
  'regions',
  'hub_tiers',
  'runway_classes',
  'eras',
  'countries',
  'airports',
  'airport_crosslinks',
];

db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(
    `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`
  );
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const hubTiers = all('SELECT * FROM hub_tiers ORDER BY sort_order');
const runwayClasses = all('SELECT * FROM runway_classes ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const airportRows = all('SELECT * FROM airports ORDER BY rank');
const crossRows = all('SELECT * FROM airport_crosslinks ORDER BY airport_id, target_site, target_name');

// Verify strict taxonomy alignment
for (const a of airportRows) {
  const country = countryById.get(a.country_id);
  if (country && country.region_id !== a.region_id) {
    throw new Error(
      `Region mismatch for ${a.id} (${a.iata}): airport region_id=${a.region_id} vs country region_id=${country.region_id}`
    );
  }
  const expRc = expectedRunwayClass(a.longest_runway_m);
  if (a.runway_class_id !== expRc) {
    throw new Error(
      `Runway class mismatch for ${a.id} (${a.iata}): longest_runway_m=${a.longest_runway_m} expects ${expRc}, got ${a.runway_class_id}`
    );
  }
  const expEra = expectedEra(a.opened_year);
  if (a.era_id !== expEra) {
    throw new Error(
      `Era mismatch for ${a.id} (${a.iata}): opened_year=${a.opened_year} expects ${expEra}, got ${a.era_id}`
    );
  }
}

// Compute rankings
const byPassengers = [...airportRows].sort(
  (a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank
);
const passengerRank = new Map(byPassengers.map((a, i) => [a.id, i + 1]));

const byRunway = [...airportRows].sort(
  (a, b) => b.longest_runway_m - a.longest_runway_m || a.rank - b.rank
);
const runwayRank = new Map(byRunway.map((a, i) => [a.id, i + 1]));

const byElevation = [...airportRows].sort(
  (a, b) => b.elevation_m - a.elevation_m || a.rank - b.rank
);
const elevationRank = new Map(byElevation.map((a, i) => [a.id, i + 1]));

const byAge = [...airportRows].sort((a, b) => a.opened_year - b.opened_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((a, i) => [a.id, i + 1]));

const airports = airportRows.map((a) => {
  const country = countryById.get(a.country_id);
  const region = regionById.get(a.region_id);
  const crosslinks = crossRows
    .filter((x) => x.airport_id === a.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...a,
    country_name: country?.name ?? a.country_id,
    country_iso2: country?.iso2 ?? a.country_id.toUpperCase(),
    region_name: region?.name ?? a.region_id,
    passenger_rank: passengerRank.get(a.id),
    runway_rank: runwayRank.get(a.id),
    elevation_rank: elevationRank.get(a.id),
    age_rank: ageRank.get(a.id),
    crosslinks,
  };
});

// Verify zero unused rows in all lookup tables
function assertAllUsed(label, list, usedSet) {
  const unused = list.filter((x) => !usedSet.has(x.id)).map((x) => x.id);
  if (unused.length > 0) {
    throw new Error(`Unused rows in ${label}.csv: ${unused.join(', ')}`);
  }
}

assertAllUsed('regions', regions, new Set(airports.map((a) => a.region_id)));
assertAllUsed('hub_tiers', hubTiers, new Set(airports.map((a) => a.hub_tier_id)));
assertAllUsed('runway_classes', runwayClasses, new Set(airports.map((a) => a.runway_class_id)));
assertAllUsed('eras', eras, new Set(airports.map((a) => a.era_id)));
assertAllUsed('countries', countries, new Set(airports.map((a) => a.country_id)));

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    airports: airports.length,
    regions: regions.length,
    hubTiers: hubTiers.length,
    runwayClasses: runwayClasses.length,
    eras: eras.length,
    countries: countries.length,
    crosslinks: crossRows.length,
  },
  regions,
  hubTiers,
  runwayClasses,
  eras,
  countries,
  airports,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/airports.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/airports.sqlite and src/data/airports.json: ${airports.length} airports across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
