export type CrosslinkSite = 'landmark' | 'bridge' | 'megamachine' | 'mountain';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface HubTier {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface RunwayClass {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface AirportCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Airport {
  rank: number;
  id: string;
  iata: string;
  icao: string;
  name: string;
  city: string;
  lat: number;
  lon: number;
  elevation_m: number;
  runways_count: number;
  longest_runway_m: number;
  terminals_count: number;
  annual_passengers_m: number;
  opened_year: number;
  hub_airlines: string;
  hub_tier_id: string;
  runway_class_id: string;
  era_id: string;
  region_id: string;
  region_name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  wikipedia_slug: string;
  summary: string;
  engineering_note: string;
  operations_note: string;
  passenger_rank: number;
  runway_rank: number;
  elevation_rank: number;
  age_rank: number;
  crosslinks: AirportCrosslink[];
}

export interface AirportsDataset {
  generatedAt: string;
  counts: {
    airports: number;
    regions: number;
    hubTiers: number;
    runwayClasses: number;
    eras: number;
    countries: number;
    crosslinks: number;
  };
  regions: Region[];
  hubTiers: HubTier[];
  runwayClasses: RunwayClass[];
  eras: Era[];
  countries: Country[];
  airports: Airport[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (a: Airport) => string;
  filterSort: (airports: Airport[]) => Airport[];
}

export interface CruiseProfileEstimate {
  id: string;
  label: string;
  aircraftExamples: string;
  cruiseKmh: number;
  blockMinutes: number;
  formattedTime: string;
  suitable: boolean;
  rangeNote: string;
}
