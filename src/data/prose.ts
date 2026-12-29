import type { Airport, ListDef } from '../types';
import {
  countriesMap,
  dataset,
  erasMap,
  formatCoords,
  formatElevation,
  formatPassengers,
  formatRunwayLength,
  getDensityAltitudeNote,
  getGlobalSummary,
  hubTiersMap,
  regionsMap,
  runwayClassesMap,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; infrastructure: string; airspace: string }> = {
  'north-america': {
    overview:
      'North America dominates global aircraft movements through sprawling multi-runway fortress hubs engineered for rapid hub-and-spoke connecting waves across the United States and Canada.',
    infrastructure:
      'Unlike Europe or East Asia, major North American airfields frequently field four to eight active runways—led by Chicago O’Hare’s eight-runway layout and Dallas/Fort Worth’s seven strips—allowing high hourly arrival rates during shifting continental weather.',
    airspace:
      'Coordinated FAA and NAV CANADA terminal radar approach zones manage dense domestic narrowbody banks alongside transatlantic East Coast gateways, transpacific West Coast hubs, and Anchorage’s polar air-freight crossroads.',
  },
  europe: {
    overview:
      'Europe balances intense international demand against historic urban footprints, slot-capped runways, nighttime noise curfews, and seamless high-speed rail integration directly beneath airport terminals.',
    infrastructure:
      'European aviation spans striking contrasts: London Heathrow moves over 83 million passengers on just two runways, Amsterdam Schiphol operates six strips three meters below sea level, while Alpine and Atlantic specialty airfields like Innsbruck, Madeira, Courchevel, and Barra test pilot skill daily.',
    airspace:
      'EUROCONTROL coordinates tightly woven multinational airspace where short-haul narrowbody networks feed intercontinental flag-carrier banks in London, Paris, Frankfurt, Amsterdam, Madrid, and Istanbul’s new Black Sea super-hub.',
  },
  'east-southeast-asia': {
    overview:
      'East and Southeast Asia represent aviation’s boldest civil engineering frontier—uniting vast artificial offshore islands, biophilic terminal landmarks, and the highest commercial runways on Earth across the Tibetan Plateau.',
    infrastructure:
      'Land scarcity around Tokyo, Osaka, Hong Kong, Seoul, and Singapore drove monumental coastal reclamation projects at Haneda, Kansai, Chek Lap Kok, Incheon, and Changi, while inland China built radial greenfield mega-hubs like Beijing Daxing and 5,500-meter mountain strips at Qamdo Bamda.',
    airspace:
      'Widebody aircraft fly remarkably short high-density trunk routes between megacities alongside ultra-long-haul transpacific and Kangaroo Route flights linking Asia with North America, Europe, and Australasia.',
  },
  'south-central-asia': {
    overview:
      'South and Central Asia pair some of the world’s fastest-growing metropolitan aviation hubs in India with legendary Himalayan mountain approaches where extreme vertical terrain forbids standard instrument landings.',
    infrastructure:
      'Delhi’s four-runway CAT III-B fog-capable airfield and Bengaluru’s dual 4,000 m parallel runways contrast vividly with Mumbai’s space-constrained intersecting runways and the dramatic cliffside shelves of Paro in Bhutan and Lukla in Nepal.',
    airspace:
      'Surging domestic narrowbody orders from Indian carriers share regional skies with high-altitude STOL turboprop shuttles climbing through winding Himalayan valleys before midday convective cloud buildup.',
  },
  'middle-east': {
    overview:
      'The Middle East functions as global aviation’s geographic fulcrum, sitting within an eight-hour widebody flight of roughly two-thirds of the human population across Europe, Asia, and Africa.',
    infrastructure:
      'Desert space and 24-hour curfew-free skies enabled super-long 4,000 to 4,850-meter parallel runways at Dubai, Doha, Abu Dhabi, Riyadh, and Jeddah—specifically sized to launch heavy widebodies safely in 45°C summer ambient heat.',
    airspace:
      'Mega-connectors Emirates, Qatar Airways, Etihad, and Saudia synchronize huge overnight and early-morning connecting banks, maximizing aircraft utilization across ultra-long-haul routes exceeding 15 hours.',
  },
  'latin-america-caribbean': {
    overview:
      'Latin America and the Caribbean unite vital high-altitude Andean capitals and massive South American trunk hubs with the world’s most celebrated short-runway island airstrips.',
    infrastructure:
      'High-elevation runways at La Paz El Alto (4,061 m), Bogotá (2,548 m), and Mexico City (2,230 m) require 3,800 to 4,000 m paved strips to offset thin air, while tiny Caribbean islands like Saba (400 m) and St. Barts (646 m) restrict scheduled flights to nimble STOL turboprops.',
    airspace:
      'North-south intercontinental corridors tie São Paulo, Bogotá, Santiago, Lima, and Buenos Aires to Miami, Madrid, and Panama while inter-island hops navigate gusting Caribbean trade winds and tight coastal terrain.',
  },
  'africa-oceania': {
    overview:
      'Africa and Oceania anchor long-distance continental corridors where vast oceans, high plateaus, and mountain valleys make aviation essential to commerce and daily mobility.',
    infrastructure:
      'Highveld and highland hubs like Addis Ababa (2,334 m), Johannesburg (1,694 m), and Nairobi (1,624 m) rely on extra-long 3,800 to 4,421 m runways, while Oceania spans Sydney’s Botany Bay peninsulas, Auckland’s ultra-long-haul hub, and Queenstown’s satellite-guided Southern Alps valley.',
    airspace:
      'Curfew management at Sydney contrasts with 24-hour operations in Melbourne and Auckland, while African flag carriers Ethiopian Airlines, EgyptAir, Royal Air Maroc, and Kenya Airways weave intra-continental spokes into intercontinental widebody networks.',
  },
};

export const HUB_TIER_GUIDES: Record<string, string> = {
  'global-mega-hub':
    'Global Mega-Hubs move tens of millions of travelers every year through coordinated multi-bank airline schedules, multi-runway instrument systems, and vast air-cargo campuses. They serve as primary alliance fortresses connecting domestic feeder markets with every major world region.',
  'continental-hub':
    'Continental Hubs form the backbone of national and inter-regional aviation—typically moving 15 to 45 million annual passengers with dedicated flag-carrier networks, intercontinental widebody gates, and direct rail or express transit links into major economic capitals.',
  'regional-gateway':
    'Regional Gateways link strategic metropolitan economies, transpolar cargo lanes, island archipelagos, and high-growth corridors to the global hub network. Many handle specialized missions—from Anchorage’s global freight refueling waves to Keflavík’s single-aisle transatlantic transfers.',
  'extreme-iconic-strip':
    'Extreme & Iconic Strips represent the sharpest operational edges of commercial aviation. Whether constrained by 400-meter volcanic cliffs, 4,400-meter Tibetan density altitude, 18.66-percent Alpine slopes, tidal ocean sands, or steep urban Docklands glideslopes, these airports require specialized aircraft and elite crew qualification.',
};

export const RUNWAY_CLASS_GUIDES: Record<string, string> = {
  'super-long':
    'Super-Long runways (4,000 meters and longer) provide critical acceleration and rejected-takeoff margins where heavy widebodies confront hot desert air, high-altitude mountain plateaus, or maximum-gross-weight ultra-long-haul fuel loads exceeding 15 hours of flight.',
  'heavy-widebody':
    'Heavy Widebody runways (3,200 to 3,999 meters) form the international workhorse standard across major sea-level and mid-elevation hubs, comfortably supporting continuous Airbus A380, Boeing 777, Boeing 787, and heavy freighter waves in all weather.',
  'standard-jet':
    'Standard Jet runways (2,400 to 3,199 meters) sustain high-frequency Airbus A320 and Boeing 737 fleets as well as medium-to-long-haul widebodies operating at sea-level hubs like Charlotte, Boston, Dublin, Manchester, Keflavík, and Madeira.',
  'short-stol':
    'Short / STOL runways (under 2,400 meters) define aviation’s most technically demanding airfields—ranging from steep-approach urban jet strips like London City and Santos Dumont to sub-650-meter mountain and island runways exclusive to Twin Otter and short-field turboprops.',
};

export const ERA_GUIDES: Record<string, string> = {
  pioneer:
    'Pioneer airports opened before 1945 began as grass fields, coastal seaplane bases, or military airmail strips on the urban fringe. Surviving a full century of aviation evolution forced creative concrete extensions, bay reclamation, noise-abatement tracks, and multi-layered terminal rebuilds.',
  'jet-age':
    'Jet Age airports (1945–1969) were designed as postwar civil aviation transitioned from piston propliners to Boeing 707 and DC-8 jetliners—introducing 3,500-meter concrete runways, radar approach control, and iconic midcentury terminal silhouettes.',
  'widebody-era':
    'Widebody Era airports (1970–1994) scaled airfield geometry around the arrival of the Boeing 747 and deregulated hub-and-spoke networks—pioneering vast greenfield plots like DFW and Munich, offshore artificial islands like Kansai, and parallel independent instrument runways.',
  'mega-hub-era':
    'Mega-Hub Era airports (1995–2014) fused massive passenger scale with soaring architectural daylight, automated people movers, intermodal high-speed rail stations, and reclaimed coastal platforms at Denver, Hong Kong, Kuala Lumpur, Shanghai Pudong, Incheon, Bangkok, and Doha.',
  'next-gen':
    'Next-Gen airports (2015–present) represent twenty-first-century clean-sheet aviation cities like Istanbul Airport and Beijing Daxing—featuring colossal unified radial terminal roofs, triple-independent runway geometry, and digital air traffic infrastructure built beyond 100 million annual passengers.',
};

export function buildGroupStats(items: Airport[]) {
  const count = items.length;
  const totalPaxM = Number(items.reduce((acc, a) => acc + a.annual_passengers_m, 0).toFixed(1));
  const totalRunways = items.reduce((acc, a) => acc + a.runways_count, 0);
  const avgRunwayM = Math.round(
    items.reduce((acc, a) => acc + a.longest_runway_m, 0) / Math.max(1, count)
  );
  const avgElevationM = Math.round(
    items.reduce((acc, a) => acc + a.elevation_m, 0) / Math.max(1, count)
  );
  const busiest = [...items].sort((a, b) => b.annual_passengers_m - a.annual_passengers_m)[0] ?? null;
  const longest = [...items].sort((a, b) => b.longest_runway_m - a.longest_runway_m)[0] ?? null;
  const highest = [...items].sort((a, b) => b.elevation_m - a.elevation_m)[0] ?? null;
  const oldest = [...items].sort((a, b) => a.opened_year - b.opened_year)[0] ?? null;
  return {
    count,
    totalPaxM,
    totalRunways,
    avgRunwayM,
    avgElevationM,
    busiest,
    longest,
    highest,
    oldest,
  };
}

export function buildAirportFaqs(airport: Airport): Array<{ q: string; a: string }> {
  const region = regionsMap.get(airport.region_id);
  const tier = hubTiersMap.get(airport.hub_tier_id);
  const runwayClass = runwayClassesMap.get(airport.runway_class_id);
  const era = erasMap.get(airport.era_id);
  const da = getDensityAltitudeNote(airport.elevation_m);

  return [
    {
      q: `What are the IATA and ICAO codes for ${airport.name}?`,
      a: `${airport.name} uses the 3-letter IATA code ${airport.iata} and the 4-letter ICAO code ${airport.icao}. It serves ${airport.city}, ${airport.country_name} (${region?.name ?? airport.region_name}) at coordinates ${formatCoords(airport.lat, airport.lon)}.`,
    },
    {
      q: `How long is the longest runway at ${airport.iata} and how many runways does it operate?`,
      a: `${airport.name} operates ${airport.runways_count} runway${airport.runways_count === 1 ? '' : 's'}, with its longest runway measuring ${formatRunwayLength(airport.longest_runway_m)}—ranking #${airport.runway_rank} out of ${dataset.counts.airports} profiled world airports (${runwayClass?.name ?? airport.runway_class_id}).`,
    },
    {
      q: `How many passengers use ${airport.name} each year?`,
      a: `Recent traffic figures place ${airport.name} at approximately ${formatPassengers(airport.annual_passengers_m)} across ${airport.terminals_count} primary passenger terminal${airport.terminals_count === 1 ? '' : 's'}, ranking #${airport.passenger_rank} globally in this atlas (${tier?.name ?? airport.hub_tier_id}). Primary hub or anchor carriers include ${airport.hub_airlines}.`,
    },
    {
      q: `What is ${airport.iata}’s airfield elevation and how does altitude affect takeoffs?`,
      a: `Airfield elevation sits at ${formatElevation(airport.elevation_m)} (#${airport.elevation_rank} highest in the atlas). ${da.note}`,
    },
    {
      q: `When did ${airport.name} open and what makes its engineering notable?`,
      a: `${airport.name} opened in ${airport.opened_year} (${era?.name ?? airport.era_id}, ranking #${airport.age_rank} oldest in the atlas). ${airport.engineering_note}`,
    },
    {
      q: `What defines day-to-day flight operations at ${airport.iata}?`,
      a: airport.operations_note,
    },
  ];
}

export function buildAirportEditorial(airport: Airport) {
  const globalSummary = getGlobalSummary();
  const region = regionsMap.get(airport.region_id);
  const tier = hubTiersMap.get(airport.hub_tier_id);
  const runwayClass = runwayClassesMap.get(airport.runway_class_id);
  const era = erasMap.get(airport.era_id);
  const da = getDensityAltitudeNote(airport.elevation_m);

  const runwayDelta = airport.longest_runway_m - globalSummary.avgRunwayM;
  const runwayComparison =
    runwayDelta > 150
      ? `${runwayDelta.toLocaleString('en-US')} m longer than the ${globalSummary.avgRunwayM.toLocaleString('en-US')} m atlas average`
      : runwayDelta < -150
        ? `${Math.abs(runwayDelta).toLocaleString('en-US')} m shorter than the ${globalSummary.avgRunwayM.toLocaleString('en-US')} m atlas average`
        : `closely aligned with the ${globalSummary.avgRunwayM.toLocaleString('en-US')} m atlas average`;

  const performanceAnalysis = `${airport.name} (${airport.iata}/${airport.icao}) combines ${airport.runways_count} runway${airport.runways_count === 1 ? '' : 's'} and ${airport.terminals_count} main terminal complex${airport.terminals_count === 1 ? '' : 'es'} to handle roughly ${formatPassengers(airport.annual_passengers_m)}. Its longest paved strip reaches ${formatRunwayLength(airport.longest_runway_m)}—${runwayComparison}—ranking #${airport.runway_rank} in runway length, #${airport.passenger_rank} in annual passenger volume, #${airport.elevation_rank} in airfield elevation, and #${airport.age_rank} by opening year (${airport.opened_year}) across our ${dataset.counts.airports}-airport global index. ${da.note}`;

  return {
    performanceAnalysis,
    tierGuide: HUB_TIER_GUIDES[airport.hub_tier_id] ?? HUB_TIER_GUIDES['continental-hub'],
    runwayClassGuide:
      RUNWAY_CLASS_GUIDES[airport.runway_class_id] ?? RUNWAY_CLASS_GUIDES['heavy-widebody'],
    eraGuide: ERA_GUIDES[airport.era_id] ?? ERA_GUIDES['jet-age'],
    regionGuide: REGION_GUIDES[airport.region_id] ?? REGION_GUIDES['north-america'],
    labels: {
      region: region?.name ?? airport.region_name,
      tier: tier?.name ?? airport.hub_tier_id,
      runwayClass: runwayClass?.name ?? airport.runway_class_id,
      era: era?.name ?? airport.era_id,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'hub-tier' | 'runway-class' | 'era' | 'country',
  name: string,
  items: Airport[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const sampleNames = items
    .slice(0, 5)
    .map((a) => `${a.name} (${a.iata})`)
    .join(', ');

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many airports are profiled under ${name}?`,
      a: `World Airport Index catalogs ${stats.count} profiled airport${stats.count === 1 ? '' : 's'} under ${name}, accounting for approximately ${stats.totalPaxM.toLocaleString('en-US')} million annual passengers and ${stats.totalRunways} total runways—including ${sampleNames}${items.length > 5 ? ', plus additional entries listed below' : ''}.`,
    },
    {
      q: `What is the average runway length and airfield elevation for ${name}?`,
      a: `Across this ${kind.replace('-', ' ')} group, longest runways average ${formatRunwayLength(stats.avgRunwayM)}, while airfield elevation averages ${formatElevation(stats.avgElevationM)}.`,
    },
  ];

  if (stats.busiest && stats.longest) {
    faqs.push({
      q: `Which ${name} airport handles the most passengers and which has the longest runway?`,
      a: `${stats.busiest.name} (${stats.busiest.iata}) leads traffic at ${formatPassengers(stats.busiest.annual_passengers_m)}, while ${stats.longest.name} (${stats.longest.iata}) features the longest runway at ${formatRunwayLength(stats.longest.longest_runway_m)}.`,
    });
  }

  if (stats.highest && stats.oldest) {
    faqs.push({
      q: `Which entry in ${name} sits at the highest elevation and which opened earliest?`,
      a: `${stats.highest.name} (${stats.highest.iata}) reaches the highest elevation at ${formatElevation(stats.highest.elevation_m)}, while ${stats.oldest.name} (${stats.oldest.iata}) anchors the earliest founding date in ${stats.oldest.opened_year}.`,
    });
  }

  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'hub-tier' | 'runway-class' | 'era' | 'country',
  id: string,
  name: string,
  items: Airport[]
): string[] {
  const stats = buildGroupStats(items);
  const globalSummary = getGlobalSummary();
  const paragraphs: string[] = [];

  if (kind === 'region') {
    const g = REGION_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.infrastructure, g.airspace);
  } else if (kind === 'hub-tier') {
    if (HUB_TIER_GUIDES[id]) paragraphs.push(HUB_TIER_GUIDES[id]);
    paragraphs.push(
      `Across the ${stats.count} ${name} airports tracked here, combined passenger volume reaches ${stats.totalPaxM.toLocaleString('en-US')} million per year over ${stats.totalRunways} runways. Comparing their mean longest runway (${formatRunwayLength(stats.avgRunwayM)}) against the ${globalSummary.avgRunwayM.toLocaleString('en-US')} m global atlas average highlights how aircraft mission profiles shape concrete and asphalt engineering.`
    );
  } else if (kind === 'runway-class') {
    if (RUNWAY_CLASS_GUIDES[id]) paragraphs.push(RUNWAY_CLASS_GUIDES[id]);
    paragraphs.push(
      `The ${stats.count} airports in the ${name} class average ${formatElevation(stats.avgElevationM)} in elevation and handle ${stats.totalPaxM.toLocaleString('en-US')} million annual travelers across ${stats.totalRunways} combined runways. Runway classification dictates not only maximum aircraft takeoff weight, but also intercontinental route reach, climb obstacle clearance, and diversion suitability.`
    );
  } else if (kind === 'era') {
    if (ERA_GUIDES[id]) paragraphs.push(ERA_GUIDES[id]);
    paragraphs.push(
      `The ${stats.count} ${name} facilities profiled in this collection move ${stats.totalPaxM.toLocaleString('en-US')} million annual passengers across ${stats.totalRunways} runways, averaging ${formatRunwayLength(stats.avgRunwayM)} in maximum runway length. Their enduring layouts show how civil aviation continuously adapts legacy airfields alongside clean-sheet megaprojects.`
    );
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    const region = country ? regionsMap.get(country.region_id) : undefined;
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview);
      paragraphs.push(REGION_GUIDES[country.region_id].infrastructure);
    }
    const detailNarrative = items
      .slice(0, 3)
      .map(
        (a) =>
          `${a.name} (${a.iata}/${a.icao}, ${a.city}, opened ${a.opened_year}): ${a.summary} ${a.engineering_note} ${a.operations_note}`
      )
      .join(' ');
    paragraphs.push(
      `Within ${name}${region ? ` (${region.name})` : ''}, World Airport Index profiles ${stats.count} major or iconic airfield${stats.count === 1 ? '' : 's'} handling approximately ${stats.totalPaxM.toLocaleString('en-US')} million annual travelers across ${stats.totalRunways} runway${stats.totalRunways === 1 ? '' : 's'}. ${detailNarrative}`
    );
  }

  if (stats.busiest && stats.longest && stats.highest) {
    paragraphs.push(
      `Operational snapshot for ${name}: ${stats.busiest.name} (${stats.busiest.iata}) leads traffic at ${formatPassengers(stats.busiest.annual_passengers_m)}, ${stats.longest.name} (${stats.longest.iata}) provides the longest runway at ${formatRunwayLength(stats.longest.longest_runway_m)}, and ${stats.highest.name} (${stats.highest.iata}) reaches the greatest airfield elevation at ${formatElevation(stats.highest.elevation_m)}.`
    );
  }

  return paragraphs;
}

export function buildListEditorial(
  list: ListDef,
  items: Airport[]
): { paragraphs: string[]; faqs: Array<{ q: string; a: string }> } {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const regionsRepresented = new Set(items.map((a) => a.region_name));
  const tiersRepresented = new Set(
    items.map((a) => hubTiersMap.get(a.hub_tier_id)?.name ?? a.hub_tier_id)
  );

  const paragraphs = [
    `${list.description} Together, these ten featured airports account for ${stats.totalPaxM.toLocaleString('en-US')} million annual passengers across ${stats.totalRunways} runways, averaging ${formatRunwayLength(stats.avgRunwayM)} in longest runway length and ${formatElevation(stats.avgElevationM)} in elevation.`,
    `${top ? `${top.name} (${top.iata}, ${top.country_name}) leads this ranking at ${list.getMetric(top)}, ` : ''}${second ? `followed directly by ${second.name} (${second.iata}, ${second.country_name}) at ${list.getMetric(second)}. ` : ''}The collection spans ${regionsRepresented.size} world region${regionsRepresented.size === 1 ? '' : 's'} (${Array.from(regionsRepresented).join(', ')}) and ${tiersRepresented.size} operational hub tier${tiersRepresented.size === 1 ? '' : 's'}.`,
    `Aviation planners never evaluate an airport by a single dimension alone. A 5,500-meter Tibetan Plateau strip solves thin-air physics at 4,334 m elevation, whereas London Heathrow squeezes 83.9 million passengers onto two sea-level runways through precision air traffic metering and widebody gauge. Exploring rankings side by side exposes how geography, fleet mix, and airline hub strategy interact across global civil aviation.`,
  ];

  const faqs = [
    {
      q: `Which airport ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} (${top.iata}/${top.icao}) in ${top.city}, ${top.country_name} takes the #1 position with ${list.getMetric(top)} and handles ${formatPassengers(top.annual_passengers_m)}.`
        : 'This collection currently has no matching entries.',
    },
    {
      q: `How is the ${list.title} ranking computed?`,
      a: `${list.description} Every ranking is derived deterministically from our normalized SQLite database covering ${dataset.counts.airports} global airports.`,
    },
    {
      q: `Which world regions appear in this Top 10 list?`,
      a: `This ranking includes airports across ${Array.from(regionsRepresented).join(', ')}—spanning ${Array.from(tiersRepresented).join(', ')}.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What is the difference between IATA and ICAO airport codes?',
    a: 'IATA codes are 3-letter commercial passenger identifiers (such as ATL, LHR, HND, or DXB) printed on boarding passes and luggage tags. ICAO codes are 4-letter geographic air-traffic-control location indicators (such as KATL, EGLL, RJTT, or OMDB) used in flight plans, NOTAMs, and METAR weather reports.',
  },
  {
    q: 'Why do high-altitude and hot desert airports need 4,000+ meter runways?',
    a: 'Air density drops as elevation or ambient temperature increases. Thinner air generates less aerodynamic wing lift and lowers jet turbine thrust, forcing aircraft to reach higher true ground speeds before liftoff—which is why Qamdo Bamda (4,334 m elevation) built a 5,500 m runway and Denver (1,656 m) built North America’s longest commercial strip at 4,877 m.',
  },
  {
    q: 'How does the Great-Circle Flight Route Calculator compute distance and flight time?',
    a: 'Our interactive route calculator uses the exact spherical Haversine great-circle formula across each airport’s published latitude and longitude to output kilometers, statute miles, and nautical miles, then estimates block flight time across three cruise profiles (Regional Turboprop 520 km/h, Narrowbody Jet 840 km/h, and Long-Haul Widebody 905 km/h) plus a realistic taxi/climb/approach pad.',
  },
  {
    q: 'How are airports classified across hub tiers, runway classes, and eras?',
    a: 'World Airport Index normalizes all 100 airports into 7 geographic regions, 4 operational hub tiers (Global Mega-Hub through Extreme & Iconic Strip), 4 strict metric runway classes (Short / STOL <2,400 m up to Super-Long 4,000 m+), and 5 historical founding eras (Pioneer Pre-1945 through Next-Gen 2015–present).',
  },
];
