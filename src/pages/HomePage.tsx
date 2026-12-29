import { Link } from 'react-router-dom';
import { AirportCard } from '../components/AirportCard';
import { AirportMap } from '../components/AirportMap';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  dataset,
  formatPassengersShort,
  formatRunwayShort,
  getGlobalSummary,
  LIST_DEFS,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.airports.slice(0, 9);
  const summary = getGlobalSummary();
  const busiest = [...dataset.airports]
    .sort((a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank)
    .slice(0, 5);
  const longestRunways = [...dataset.airports]
    .sort((a, b) => b.longest_runway_m - a.longest_runway_m || b.elevation_m - a.elevation_m)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Aviation Atlas &middot; 100 Major &amp; Iconic Airfields</p>
        <h1>World Airport Index</h1>
        <p className="hero-lead">
          Explore 100 major international mega-hubs, intercontinental connectors, and extreme high-altitude, cliffside,
          and tidal-beach airstrips across {dataset.counts.countries} countries and territories. Every dossier pairs
          exact IATA/ICAO data with a true-scale Runway Scale Visualizer and Great-Circle Flight Route Calculator.
        </p>
        <div className="hero-actions">
          <Link to="/airports/" className="btn-primary">
            Browse All 100 Airports
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Route Calculator &amp; Comparer
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Airports</dt>
            <dd>{dataset.counts.airports}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>Annual Pax</dt>
            <dd>{summary.totalPassengersB}B</dd>
          </div>
          <div>
            <dt>Total Runways</dt>
            <dd>{summary.totalRunways}</dd>
          </div>
          <div>
            <dt>Longest Strip</dt>
            <dd>{formatRunwayShort(summary.maxRunway.longest_runway_m)}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive Aviation Radar Map</p>
            <h2>Global Distribution of 100 Profiled Airports</h2>
          </div>
          <p className="muted">
            Select any marker to open its airport dossier. Circle radius scales by annual traffic; amber pins mark Extreme &amp; Iconic Strips.
          </p>
        </div>
        <AirportMap airports={dataset.airports} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Gateways</p>
            <h2>Busiest Intercontinental Mega-Hubs</h2>
          </div>
          <Link to="/airports/">View full 100-airport directory &rarr;</Link>
        </div>
        <div className="airport-grid">
          {featured.map((a) => (
            <AirportCard key={a.id} airport={a} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Passenger Throughput</p>
          <h2>Busiest Passenger Mega-Hubs</h2>
          <ol className="rank-list">
            {busiest.map((a) => (
              <li key={a.id}>
                <Link to={`/airports/${a.id}/`}>
                  <strong className="mono">{a.iata}</strong> &middot; {a.name}
                </Link>
                <span className="mono sky-text">{formatPassengersShort(a.annual_passengers_m)} / yr</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/busiest-passenger-hubs/">Open full Top 10 Busiest Hubs &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Runway Engineering</p>
          <h2>Longest Commercial Runways</h2>
          <ol className="rank-list">
            {longestRunways.map((a) => (
              <li key={a.id}>
                <Link to={`/airports/${a.id}/`}>
                  <strong className="mono">{a.iata}</strong> &middot; {a.name}
                </Link>
                <span className="mono amber-text">{formatRunwayShort(a.longest_runway_m)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/longest-runways/">Open full Top 10 Longest Runways &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Aviation Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.airports.filter((a) => a.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} airports</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Operational Classification</p>
          <h2>Browse By Hub Tier</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.hubTiers.map((t) => {
              const count = dataset.airports.filter((a) => a.hub_tier_id === t.id).length;
              return (
                <Link key={t.id} to={`/hub-tiers/${t.id}/`} className="pill-tag link-pill">
                  {t.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Pavement Length</p>
          <h2>Browse By Runway Class</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.runwayClasses.map((rc) => {
              const count = dataset.airports.filter((a) => a.runway_class_id === rc.id).length;
              return (
                <Link key={rc.id} to={`/runway-classes/${rc.id}/`} className="pill-tag link-pill">
                  {rc.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="panel-card">
        <p className="eyebrow">Aviation History</p>
        <h2>Browse By Founding Era</h2>
        <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
          {dataset.eras.map((e) => {
            const count = dataset.airports.filter((a) => a.era_id === e.id).length;
            return (
              <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                {e.name} ({count})
              </Link>
            );
          })}
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>Engineering Global Flight: From 400-Meter Cliffs to Eight-Runway Mega-Hubs</h2>
        <p>
          Every commercial airport solves a demanding equation linking local geography, atmospheric physics, airline
          network design, and urban land constraints. At one extreme stand colossal connecting machines like Atlanta
          (ATL), Dubai (DXB), Dallas/Fort Worth (DFW), and Chicago O’Hare (ORD), moving 80 to 108 million travelers per
          year across complex parallel instrument runways. At the opposite edge lie specialty airfields like Saba’s
          400-meter cliff strip (SAB), Daocheng Yading at 4,411 meters altitude (DCY), Qamdo Bamda’s 5,500-meter Tibetan
          pavement (BPX), and Scotland’s tidal beach runway at Barra (BRR).
        </p>
        <p>
          World Airport Index structures all 100 airfields inside a normalized relational SQLite database with strict
          IATA/ICAO uniqueness and metric taxonomy verification—pairing Natural Earth great-circle cartography with
          interactive runway-scale and block-time flight calculators for aviation enthusiasts, travelers, and students.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
