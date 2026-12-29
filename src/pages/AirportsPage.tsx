import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AirportCard } from '../components/AirportCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatElevationShort,
  formatPassengersShort,
  formatRunwayShort,
  hubTiersMap,
  runwayClassesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'passengers' | 'runway' | 'elevation' | 'runways_count' | 'oldest' | 'iata';

export function AirportsPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [tierId, setTierId] = useState('all');
  const [runwayClassId, setRunwayClassId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.airports.filter((a) => {
      if (regionId !== 'all' && a.region_id !== regionId) return false;
      if (tierId !== 'all' && a.hub_tier_id !== tierId) return false;
      if (runwayClassId !== 'all' && a.runway_class_id !== runwayClassId) return false;
      if (eraId !== 'all' && a.era_id !== eraId) return false;
      if (q) {
        const hay = `${a.iata} ${a.icao} ${a.name} ${a.city} ${a.country_name} ${a.hub_airlines} ${a.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'passengers') return b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank;
      if (sortBy === 'runway') return b.longest_runway_m - a.longest_runway_m || a.rank - b.rank;
      if (sortBy === 'elevation') return b.elevation_m - a.elevation_m || a.rank - b.rank;
      if (sortBy === 'runways_count') return b.runways_count - a.runways_count || b.annual_passengers_m - a.annual_passengers_m;
      if (sortBy === 'oldest') return a.opened_year - b.opened_year || a.rank - b.rank;
      if (sortBy === 'iata') return a.iata.localeCompare(b.iata);
      return a.rank - b.rank;
    });
  }, [query, regionId, tierId, runwayClassId, eraId, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.airports} Airports</p>
        <h1>All 100 World Airports</h1>
        <p className="hero-lead">
          Search by IATA or ICAO code, city, country, or hub airline—and filter all 100 airports across seven world
          regions, four operational hub tiers, four runway length classes, and five aviation founding eras.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter world airports">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search airports
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search IATA (ATL, DXB, LHR), ICAO, city, country, or airline..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="passengers">Sort: Busiest (Annual Pax)</option>
            <option value="runway">Sort: Longest Runway</option>
            <option value="elevation">Sort: Highest Elevation</option>
            <option value="runways_count">Sort: Most Runways</option>
            <option value="oldest">Sort: Oldest Opened</option>
            <option value="iata">Sort: IATA Code (A–Z)</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by hub tier"
            className="select-input"
            value={tierId}
            onChange={(e) => setTierId(e.target.value)}
          >
            <option value="all">All Hub Tiers (4)</option>
            {dataset.hubTiers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by runway class"
            className="select-input"
            value={runwayClassId}
            onChange={(e) => setRunwayClassId(e.target.value)}
          >
            <option value="all">All Runway Classes (4)</option>
            {dataset.runwayClasses.map((rc) => (
              <option key={rc.id} value={rc.id}>
                {rc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by founding era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (5)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.airports} airports.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="airport-grid" aria-label="Filtered airports grid">
          {filtered.map((a) => (
            <AirportCard key={a.id} airport={a} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} world airports`}
          headers={['Airport', 'IATA / ICAO', 'Country', 'Hub Tier', 'Runways', 'Longest Rwy', 'Elevation', 'Annual Pax']}
          rows={filtered.map((a) => ({
            key: a.id,
            header: <Link to={`/airports/${a.id}/`}>{a.name}</Link>,
            numericIndices: [4, 5, 6, 7],
            cells: [
              <span key="codes" className="mono sky-text">{a.iata} / {a.icao}</span>,
              <Link key="country" to={`/countries/${a.country_id}/`}>{a.country_name}</Link>,
              hubTiersMap.get(a.hub_tier_id)?.name ?? a.hub_tier_id,
              <span key="rwyc" className="mono">{a.runways_count}</span>,
              <span key="rwyl" className="mono">{formatRunwayShort(a.longest_runway_m)}</span>,
              <span key="elev" className="mono">{formatElevationShort(a.elevation_m)}</span>,
              <span key="pax" className="mono">{formatPassengersShort(a.annual_passengers_m)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Global Aviation Taxonomy</h2>
        <p>
          Every airport in this directory carries standardized IATA and ICAO identifiers, WGS84 coordinates, airfield
          elevation, active runway counts, longest paved runway length, primary passenger terminals, annual passenger
          throughput, and founding era. Filter by Runway Class to separate 4,000+ meter Super-Long strips built for
          hot-and-high departures from Short / STOL runways under 2,400 meters, or filter by Hub Tier to isolate all
          Extreme &amp; Iconic Strips worldwide.
        </p>
        <p>
          Want to calculate exact Haversine great-circle distances and flight times between any two airfields? Open the{' '}
          <Link to="/compare/">Compare &amp; Route Calculator</Link> workspace, or browse our eight curated{' '}
          <Link to="/lists/">Top 10 Lists</Link> spanning passenger mega-hubs, multi-runway complexes, and extreme
          high-elevation airfields.
        </p>
        <p className="muted">
          Taxonomy coverage: {dataset.runwayClasses.map((rc) => rc.name).join(' · ')} &mdash;{' '}
          {dataset.eras.map((e) => erasMap.get(e.id)?.name).join(' · ')} &mdash;{' '}
          {dataset.runwayClasses.map((rc) => runwayClassesMap.get(rc.id)?.id).length} metric tiers.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
