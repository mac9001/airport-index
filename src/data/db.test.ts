import { describe, expect, it } from 'vitest';
import {
  airportsByIataMap,
  airportsMap,
  computeRouteMetrics,
  countriesMap,
  dataset,
  erasMap,
  estimateFlightTimes,
  formatCoords,
  formatDuration,
  formatElevation,
  formatPassengers,
  formatRunwayLength,
  haversineDistanceKm,
  hubTiersMap,
  LIST_DEFS,
  regionsMap,
  runwayClassesMap,
} from './db';

const REQUIRED_IATA = [
  'ATL', 'DXB', 'DFW', 'LHR', 'HND', 'DEN', 'IST', 'LAX', 'ORD', 'DEL',
  'PVG', 'CAN', 'CDG', 'AMS', 'MAD', 'FRA', 'SIN', 'ICN', 'BKK', 'CLT',
  'LAS', 'MCO', 'MIA', 'JFK', 'EWR', 'SFO', 'SEA', 'PHX', 'IAH', 'BOS',
  'YYZ', 'YVR', 'MEX', 'GRU', 'BOG', 'SCL', 'EZE', 'LIM', 'PEK', 'PKX',
  'HKG', 'NRT', 'KIX', 'TPE', 'KUL', 'CGK', 'MNL', 'BOM', 'BLR', 'DOH',
  'AUH', 'RUH', 'JED', 'CAI', 'JNB', 'ADD', 'CMN', 'SYD', 'MEL', 'AKL',
  'MUC', 'ZRH', 'VIE', 'FCO', 'BCN', 'LGW', 'MAN', 'DUB', 'CPH', 'OSL',
  'ARN', 'HEL', 'LIS', 'ATH', 'WAW', 'PRG', 'BRU', 'GVA', 'KEF', 'ANC',
  'HNL', 'SXM', 'GIB', 'FNC', 'PBH', 'LUA', 'LPB', 'DCY', 'BPX', 'CVF',
  'BRR', 'SAB', 'ZQN', 'INN', 'LCY', 'SBH', 'SDU', 'GIG', 'CPT', 'NBO',
];

describe('World Airport Index normalized dataset', () => {
  it('contains exactly 100 unique airports ranked 1..100 with unique IATA and ICAO codes', () => {
    expect(dataset.airports).toHaveLength(100);
    expect(dataset.counts.airports).toBe(100);

    const ids = new Set(dataset.airports.map((a) => a.id));
    const iatas = new Set(dataset.airports.map((a) => a.iata));
    const icaos = new Set(dataset.airports.map((a) => a.icao));
    expect(ids.size).toBe(100);
    expect(iatas.size).toBe(100);
    expect(icaos.size).toBe(100);

    const ranks = dataset.airports.map((a) => a.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all 100 required iconic & major world IATA airports', () => {
    for (const code of REQUIRED_IATA) {
      expect(airportsByIataMap.has(code), `Missing required IATA: ${code}`).toBe(true);
    }
  });

  it('has 7 regions, 4 hub tiers, 4 runway classes, 5 eras, and zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.hubTiers).toHaveLength(4);
    expect(dataset.runwayClasses).toHaveLength(4);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(50);

    expect(new Set(dataset.airports.map((a) => a.region_id)).size).toBe(dataset.regions.length);
    expect(new Set(dataset.airports.map((a) => a.hub_tier_id)).size).toBe(dataset.hubTiers.length);
    expect(new Set(dataset.airports.map((a) => a.runway_class_id)).size).toBe(
      dataset.runwayClasses.length
    );
    expect(new Set(dataset.airports.map((a) => a.era_id)).size).toBe(dataset.eras.length);
    expect(new Set(dataset.airports.map((a) => a.country_id)).size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, formats, numeric bounds, and record-holder facts', () => {
    for (const a of dataset.airports) {
      expect(a.iata).toMatch(/^[A-Z]{3}$/);
      expect(a.icao).toMatch(/^[A-Z]{4}$/);
      expect(countriesMap.has(a.country_id), `${a.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(a.region_id), `${a.id} invalid region_id`).toBe(true);
      expect(hubTiersMap.has(a.hub_tier_id), `${a.id} invalid hub_tier_id`).toBe(true);
      expect(runwayClassesMap.has(a.runway_class_id), `${a.id} invalid runway_class_id`).toBe(true);
      expect(erasMap.has(a.era_id), `${a.id} invalid era_id`).toBe(true);

      expect(a.lat).toBeGreaterThanOrEqual(-90);
      expect(a.lat).toBeLessThanOrEqual(90);
      expect(a.lon).toBeGreaterThanOrEqual(-180);
      expect(a.lon).toBeLessThanOrEqual(180);
      expect(a.runways_count).toBeGreaterThanOrEqual(1);
      expect(a.longest_runway_m).toBeGreaterThanOrEqual(400);
      expect(a.annual_passengers_m).toBeGreaterThan(0);
      expect(a.wikipedia_slug.length).toBeGreaterThan(0);
    }

    // Record-holder sanity checks
    expect(airportsByIataMap.get('DCY')?.elevation_m).toBe(4411);
    expect(airportsByIataMap.get('BPX')?.longest_runway_m).toBe(5500);
    expect(airportsByIataMap.get('SAB')?.longest_runway_m).toBe(400);
    expect(airportsByIataMap.get('AMS')?.elevation_m).toBe(-3);
    expect(airportsMap.has('hartsfield-jackson-atlanta')).toBe(true);
  });

  it('produces 8 curated Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.airports);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      expect(new Set(items.map((x) => x.id)).size, `List ${def.id} unique`).toBe(10);
    }
  });

  it('validates network crosslinks', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThanOrEqual(50);
    for (const a of dataset.airports) {
      for (const link of a.crosslinks) {
        expect(['landmark', 'bridge', 'megamachine', 'mountain']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Haversine great-circle distance & aviation utilities', () => {
  it('computes accurate great-circle distances between iconic city pairs', () => {
    const jfk = airportsByIataMap.get('JFK')!;
    const lhr = airportsByIataMap.get('LHR')!;
    const syd = airportsByIataMap.get('SYD')!;
    const lax = airportsByIataMap.get('LAX')!;
    const sxm = airportsByIataMap.get('SXM')!;
    const sab = airportsByIataMap.get('SAB')!;

    // Same airport is 0 km
    expect(haversineDistanceKm(jfk.lat, jfk.lon, jfk.lat, jfk.lon)).toBe(0);

    // JFK <-> LHR is ~5,540 km (~3,442 mi / ~2,991 NM)
    const jfkLhr = computeRouteMetrics(jfk, lhr);
    expect(jfkLhr.km).toBeGreaterThan(5500);
    expect(jfkLhr.km).toBeLessThan(5580);
    expect(jfkLhr.miles).toBeGreaterThan(3415);
    expect(jfkLhr.nm).toBeGreaterThan(2970);

    // Symmetry check
    expect(computeRouteMetrics(lhr, jfk).km).toBe(jfkLhr.km);

    // LAX <-> SYD is ~12,050 km
    const laxSyd = computeRouteMetrics(lax, syd);
    expect(laxSyd.km).toBeGreaterThan(12000);
    expect(laxSyd.km).toBeLessThan(12120);

    // Short Caribbean hop SXM <-> SAB is ~45 km
    const sxmSab = computeRouteMetrics(sxm, sab);
    expect(sxmSab.km).toBeGreaterThan(40);
    expect(sxmSab.km).toBeLessThan(52);
  });

  it('estimates flight times across all 3 aircraft cruise profiles', () => {
    const estimates = estimateFlightTimes(5540);
    expect(estimates).toHaveLength(3);
    expect(estimates[0].cruiseKmh).toBe(520);
    expect(estimates[0].suitable).toBe(false);
    expect(estimates[1].cruiseKmh).toBe(840);
    expect(estimates[1].suitable).toBe(true);
    expect(estimates[2].cruiseKmh).toBe(905);
    expect(estimates[2].suitable).toBe(true);
    expect(estimates[2].blockMinutes).toBeLessThan(estimates[1].blockMinutes);
  });

  it('formats runways, elevation, passengers, coordinates, and durations cleanly', () => {
    expect(formatRunwayLength(4000)).toContain('4,000 m');
    expect(formatRunwayLength(4000)).toContain('13,123 ft');
    expect(formatElevation(4411)).toContain('4,411 m');
    expect(formatElevation(-3)).toContain('-3 m');
    expect(formatPassengers(108.1)).toBe('108.1M / yr');
    expect(formatPassengers(0.02)).toBe('20k / yr');
    expect(formatCoords(33.6407, -84.4277)).toBe('33.641° N, 84.428° W');
    expect(formatDuration(135)).toBe('2h 15m');
  });
});
