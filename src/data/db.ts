import rawData from './airports.json';
import type {
  Airport,
  AirportsDataset,
  Country,
  CrosslinkSite,
  CruiseProfileEstimate,
  Era,
  HubTier,
  ListDef,
  Region,
  RunwayClass,
} from '../types';

export const dataset = rawData as AirportsDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const hubTiersMap = new Map<string, HubTier>(dataset.hubTiers.map((t) => [t.id, t]));
export const runwayClassesMap = new Map<string, RunwayClass>(
  dataset.runwayClasses.map((rc) => [rc.id, rc])
);
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const airportsMap = new Map<string, Airport>(dataset.airports.map((a) => [a.id, a]));
export const airportsByIataMap = new Map<string, Airport>(dataset.airports.map((a) => [a.iata, a]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const BRIDGE_SITE_URL = (
  import.meta.env.VITE_BRIDGE_SITE_URL ?? 'https://bridgeindex.mainindex.fun'
).replace(/\/$/, '');

export const MEGAMACHINE_SITE_URL = (
  import.meta.env.VITE_MEGAMACHINE_SITE_URL ?? 'https://megamachineindex.mainindex.fun'
).replace(/\/$/, '');

export const MOUNTAIN_SITE_URL = (
  import.meta.env.VITE_MOUNTAIN_SITE_URL ?? 'https://mountainindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'bridge') return `${BRIDGE_SITE_URL}/bridges/${slug}/`;
  if (site === 'megamachine') return `${MEGAMACHINE_SITE_URL}/machines/${slug}/`;
  return `${MOUNTAIN_SITE_URL}/ranges/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'bridge') return 'Bridge Index';
  if (site === 'megamachine') return 'Megamachine Index';
  return 'Mountain Index';
}

export function metersToFeet(meters: number): number {
  return Math.round(meters * 3.28084);
}

export function formatRunwayLength(meters: number): string {
  const ft = metersToFeet(meters);
  return `${meters.toLocaleString('en-US')} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatRunwayShort(meters: number): string {
  return `${meters.toLocaleString('en-US')} m`;
}

export function formatElevation(meters: number): string {
  const ft = metersToFeet(meters);
  return `${meters.toLocaleString('en-US')} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatElevationShort(meters: number): string {
  return `${meters.toLocaleString('en-US')} m`;
}

export function formatPassengers(millions: number): string {
  if (millions >= 1) {
    return `${millions.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}M / yr`;
  }
  const thousands = Math.round(millions * 1000);
  return `${thousands.toLocaleString('en-US')}k / yr`;
}

export function formatPassengersShort(millions: number): string {
  if (millions >= 1) {
    return `${millions.toFixed(1)}M`;
  }
  return `${Math.round(millions * 1000)}k`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function formatDuration(totalMinutes: number): string {
  const rounded = Math.max(1, Math.round(totalMinutes));
  const hrs = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

const EARTH_RADIUS_KM = 6371.0088;
export const KM_TO_STATUTE_MILES = 0.621371192;
export const KM_TO_NAUTICAL_MILES = 0.539956803;

/**
 * Exact great-circle distance in kilometers using the Haversine formula.
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const rLat1 = toRad(lat1);
  const rLat2 = toRad(lat2);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

export function computeRouteMetrics(origin: Airport, destination: Airport) {
  const km = haversineDistanceKm(origin.lat, origin.lon, destination.lat, destination.lon);
  const miles = km * KM_TO_STATUTE_MILES;
  const nm = km * KM_TO_NAUTICAL_MILES;
  return {
    km: Math.round(km),
    miles: Math.round(miles),
    nm: Math.round(nm),
  };
}

export const CRUISE_PROFILES = [
  {
    id: 'turboprop',
    label: 'Regional Turboprop',
    aircraftExamples: 'ATR 72 / Dash 8-400 / Twin Otter',
    cruiseKmh: 520,
    maxNonstopKm: 1800,
    blockPadMin: 20,
  },
  {
    id: 'narrowbody',
    label: 'Narrowbody Jet',
    aircraftExamples: 'Airbus A320neo / Boeing 737 MAX',
    cruiseKmh: 840,
    maxNonstopKm: 6500,
    blockPadMin: 25,
  },
  {
    id: 'widebody',
    label: 'Long-Haul Widebody',
    aircraftExamples: 'Airbus A350-900 / Boeing 777 / 787',
    cruiseKmh: 905,
    maxNonstopKm: 16500,
    blockPadMin: 30,
  },
] as const;

export function estimateFlightTimes(distanceKm: number): CruiseProfileEstimate[] {
  return CRUISE_PROFILES.map((p) => {
    const cruiseMinutes = (distanceKm / p.cruiseKmh) * 60;
    const blockMinutes = distanceKm <= 0 ? 0 : Math.round(cruiseMinutes + p.blockPadMin);
    const suitable = distanceKm <= p.maxNonstopKm;
    const rangeNote = suitable
      ? `Within typical nonstop range (${p.maxNonstopKm.toLocaleString('en-US')} km)`
      : `Exceeds typical nonstop range (${p.maxNonstopKm.toLocaleString('en-US')} km) — fuel stop required`;
    return {
      id: p.id,
      label: p.label,
      aircraftExamples: p.aircraftExamples,
      cruiseKmh: p.cruiseKmh,
      blockMinutes,
      formattedTime: distanceKm <= 0 ? '0m' : formatDuration(blockMinutes),
      suitable,
      rangeNote,
    };
  });
}

export function getDensityAltitudeNote(elevationM: number): {
  category: string;
  takeoffPenaltyPct: number;
  note: string;
} {
  if (elevationM >= 3500) {
    const penalty = Math.round((elevationM / 300) * 9.5);
    return {
      category: 'Extreme High Altitude',
      takeoffPenaltyPct: penalty,
      note: `At ${formatElevation(elevationM)}, atmospheric air density drops below 65% of sea level—stretching required jet takeoff rolls by roughly ${penalty}%+ and demanding specialized high-altitude oxygen and performance kits.`,
    };
  }
  if (elevationM >= 1500) {
    const penalty = Math.round((elevationM / 300) * 8);
    return {
      category: 'High-Altitude Plateau',
      takeoffPenaltyPct: penalty,
      note: `At ${formatElevation(elevationM)}, thinner plateau air reduces turbine thrust and wing lift, adding roughly ${penalty}% to sea-level takeoff distance—especially during hot summer afternoons.`,
    };
  }
  if (elevationM >= 450) {
    const penalty = Math.round((elevationM / 300) * 7);
    return {
      category: 'Moderate Elevation',
      takeoffPenaltyPct: penalty,
      note: `At ${formatElevation(elevationM)}, moderate elevation adds roughly ${penalty}% to nominal sea-level takeoff roll, amplified during high-temperature desert or continental summer conditions.`,
    };
  }
  if (elevationM < 0) {
    return {
      category: 'Below Sea Level',
      takeoffPenaltyPct: 0,
      note: `Sitting ${Math.abs(elevationM)} m below sea level, dense polder air slightly improves wing lift and turbine thrust compared with standard ISA sea-level benchmarks.`,
    };
  }
  return {
    category: 'Near Sea Level',
    takeoffPenaltyPct: 0,
    note: `Near sea level (${formatElevation(elevationM)}), air density closely tracks standard ISA benchmarks; runway length demands are governed primarily by maximum takeoff weight and ambient temperature.`,
  };
}

export function getAirportStandings(airport: Airport) {
  const byRegion = dataset.airports
    .filter((a) => a.region_id === airport.region_id)
    .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank);
  const byTier = dataset.airports
    .filter((a) => a.hub_tier_id === airport.hub_tier_id)
    .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank);
  const byCountry = dataset.airports.filter((a) => a.country_id === airport.country_id);

  return {
    passengerRank: airport.passenger_rank,
    runwayRank: airport.runway_rank,
    elevationRank: airport.elevation_rank,
    ageRank: airport.age_rank,
    regionRank: byRegion.findIndex((a) => a.id === airport.id) + 1,
    regionTotal: byRegion.length,
    tierRank: byTier.findIndex((a) => a.id === airport.id) + 1,
    tierTotal: byTier.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalSummary() {
  const total = dataset.airports.length;
  const totalPassengersB = Number(
    (dataset.airports.reduce((acc, a) => acc + a.annual_passengers_m, 0) / 1000).toFixed(2)
  );
  const totalRunways = dataset.airports.reduce((acc, a) => acc + a.runways_count, 0);
  const avgRunwayM = Math.round(
    dataset.airports.reduce((acc, a) => acc + a.longest_runway_m, 0) / total
  );
  const maxRunway = [...dataset.airports].sort((a, b) => b.longest_runway_m - a.longest_runway_m)[0];
  const minRunway = [...dataset.airports].sort((a, b) => a.longest_runway_m - b.longest_runway_m)[0];
  const highest = [...dataset.airports].sort((a, b) => b.elevation_m - a.elevation_m)[0];
  return {
    totalPassengersB,
    totalRunways,
    avgRunwayM,
    maxRunway,
    minRunway,
    highest,
  };
}

export const LIST_DEFS: ListDef[] = [
  {
    id: 'busiest-passenger-hubs',
    title: 'Busiest Passenger Mega-Hubs',
    shortTitle: 'Busiest Mega-Hubs',
    eyebrow: 'Top 10 Annual Traffic',
    description:
      'The ten highest-volume commercial airports in the world ranked by annual passenger throughput, spanning North America, the Middle East, East Asia, Europe, and South Asia.',
    metricLabel: 'Annual Pax',
    getMetric: (a) => formatPassengers(a.annual_passengers_m),
    filterSort: (airports) =>
      [...airports]
        .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'longest-runways',
    title: 'Longest Commercial Runways',
    shortTitle: 'Longest Runways',
    eyebrow: 'Top 10 Runway Engineering',
    description:
      'The longest paved commercial runways in the atlas—driven by extreme Tibetan Plateau altitude, hot desert Gulf hubs, Mile-High thin air, and ultra-long-haul widebody takeoffs.',
    metricLabel: 'Longest Runway',
    getMetric: (a) => formatRunwayShort(a.longest_runway_m),
    filterSort: (airports) =>
      [...airports]
        .sort((a, b) => b.longest_runway_m - a.longest_runway_m || b.elevation_m - a.elevation_m)
        .slice(0, 10),
  },
  {
    id: 'highest-elevation',
    title: 'Highest-Elevation Airports',
    shortTitle: 'Highest Elevation',
    eyebrow: 'Top 10 High-Altitude Airfields',
    description:
      'High-altitude Himalayan, Tibetan, Andean, Alpine, and African plateau airports where thin mountain air dramatically reshapes jet climb performance and runway design.',
    metricLabel: 'Elevation',
    getMetric: (a) => formatElevationShort(a.elevation_m),
    filterSort: (airports) =>
      [...airports]
        .sort((a, b) => b.elevation_m - a.elevation_m || b.longest_runway_m - a.longest_runway_m)
        .slice(0, 10),
  },
  {
    id: 'shortest-extreme-strips',
    title: 'Shortest & Most Extreme Strips',
    shortTitle: 'Shortest & Extreme',
    eyebrow: 'Top 10 STOL & Cliff Airfields',
    description:
      'The shortest commercial runways in the atlas—featuring 400-meter volcanic cliff strips, uphill Himalayan ledges, tidal Hebridean beaches, and steep urban Docklands glideslopes.',
    metricLabel: 'Runway Length',
    getMetric: (a) => formatRunwayShort(a.longest_runway_m),
    filterSort: (airports) =>
      [...airports]
        .sort((a, b) => a.longest_runway_m - b.longest_runway_m || b.elevation_m - a.elevation_m)
        .slice(0, 10),
  },
  {
    id: 'multi-runway-complexes',
    title: 'Multi-Runway Complexes',
    shortTitle: 'Multi-Runway Hubs',
    eyebrow: 'Top 10 Airfield Capacity',
    description:
      'Colossal airfields boasting five to eight active runways engineered for simultaneous independent approaches, high hourly movements, and crosswind resilience.',
    metricLabel: 'Runways',
    getMetric: (a) => `${a.runways_count} runways`,
    filterSort: (airports) =>
      [...airports]
        .sort((a, b) => b.runways_count - a.runways_count || b.annual_passengers_m - a.annual_passengers_m)
        .slice(0, 10),
  },
  {
    id: 'busiest-us-gateways',
    title: 'Busiest US Gateways',
    shortTitle: 'Busiest US Hubs',
    eyebrow: 'Top 10 United States',
    description:
      'America’s ten busiest commercial airports by annual passenger volume, anchoring domestic fortress hubs, transcontinental corridors, and major intercontinental gateways.',
    metricLabel: 'Annual Pax',
    getMetric: (a) => formatPassengers(a.annual_passengers_m),
    filterSort: (airports) =>
      airports
        .filter((a) => a.country_id === 'us')
        .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'top-european-hubs',
    title: 'Top European Connecting Hubs',
    shortTitle: 'Top European Hubs',
    eyebrow: 'Top 10 Europe',
    description:
      'Europe’s ten highest-volume international hubs—blending slot-constrained twin-runway giants, below-sea-level polder airfields, and integrated high-speed rail terminals.',
    metricLabel: 'Annual Pax',
    getMetric: (a) => formatPassengers(a.annual_passengers_m),
    filterSort: (airports) =>
      airports
        .filter((a) => a.region_id === 'europe')
        .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'asia-middle-east-hubs',
    title: 'Asia-Pacific & Middle East Super-Hubs',
    shortTitle: 'Asia & Gulf Hubs',
    eyebrow: 'Top 10 East, South & Gulf',
    description:
      'The ten busiest commercial hubs across the Middle East, East Asia, South Asia, Southeast Asia, and Oceania—powering the world’s fastest-growing intercontinental traffic lanes.',
    metricLabel: 'Annual Pax',
    getMetric: (a) => formatPassengers(a.annual_passengers_m),
    filterSort: (airports) =>
      airports
        .filter(
          (a) =>
            a.region_id === 'east-southeast-asia' ||
            a.region_id === 'south-central-asia' ||
            a.region_id === 'middle-east' ||
            a.country_id === 'au' ||
            a.country_id === 'nz'
        )
        .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
