import { Link } from 'react-router-dom';
import { AirportComparer } from '../components/AirportComparer';
import { FaqAccordion } from '../components/FaqAccordion';
import { FlightRouteCalculator } from '../components/FlightRouteCalculator';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  airportsByIataMap,
  formatElevationShort,
  formatPassengersShort,
  formatRunwayShort,
  hubTiersMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const highlights = ['ATL', 'DXB', 'ORD', 'BPX', 'DCY', 'SAB']
    .map((code) => airportsByIataMap.get(code))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Aviation Analysis &amp; Route Workbench</p>
        <h1>Compare Airports &amp; Calculate Great-Circle Routes</h1>
        <p className="hero-lead">
          Stack any two of the 100 profiled airports side by side—then plot great-circle geodesic flight paths across
          the globe with exact Haversine distances (`km`, `mi`, `NM`) and three aircraft cruise time profiles.
        </p>
      </header>

      <FlightRouteCalculator />

      <AirportComparer />

      <section className="section-block">
        <h2>Extreme &amp; Mega-Hub Benchmark Archetypes</h2>
        <ResponsiveTable
          caption="Representative extreme and mega-hub airport benchmarks across World Airport Index"
          headers={['Airport', 'IATA / ICAO', 'Hub Tier', 'Runways', 'Longest Rwy', 'Elevation', 'Annual Pax']}
          rows={highlights.map((a) => ({
            key: a.id,
            header: <Link to={`/airports/${a.id}/`}>{a.name}</Link>,
            numericIndices: [3, 4, 5, 6],
            cells: [
              <span key="codes" className="mono sky-text">{a.iata} / {a.icao}</span>,
              hubTiersMap.get(a.hub_tier_id)?.name ?? a.hub_tier_id,
              <span key="rwyc" className="mono">{a.runways_count}</span>,
              <span key="rwyl" className="mono">{formatRunwayShort(a.longest_runway_m)}</span>,
              <span key="elev" className="mono">{formatElevationShort(a.elevation_m)}</span>,
              <span key="pax" className="mono">{formatPassengersShort(a.annual_passengers_m)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>How Great-Circle Geometry &amp; Runway Specs Interact</h2>
        <p>
          On a flat Mercator map, flights from New York (JFK) to Tokyo (HND) or London (LHR) to Los Angeles (LAX) look
          like they bow far north over Canada, Greenland, or Alaska. In three-dimensional spherical geometry, those
          polar tracks are actually the shortest straight lines on Earth—called great-circle arcs—which is why
          Anchorage (ANC) sits within 9.5 flight hours of 90 percent of the Northern Hemisphere’s industrial economy.
        </p>
        <p>
          Meanwhile, runway engineering tells an equally vivid physical story. Comparing Qamdo Bamda’s 5,500-meter
          Tibetan Plateau pavement against Saba’s 400-meter volcanic cliff strip shows how air density, aircraft wing
          loading, and local topography dictate everything from Twin Otter short-field landings to fully loaded
          Boeing 777-300ER intercontinental departures.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
