import { Link, useParams } from 'react-router-dom';
import { AirportCard } from '../components/AirportCard';
import { AirportMap } from '../components/AirportMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  countriesMap,
  dataset,
  erasMap,
  formatElevationShort,
  formatPassengersShort,
  formatRunwayShort,
  hubTiersMap,
  regionsMap,
  runwayClassesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'hub-tier' | 'runway-class' | 'era' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.airports;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Aviation Atlas';
    description = r.description;
    items = dataset.airports.filter((a) => a.region_id === r.id);
    peers = dataset.regions
      .filter((x) => x.id !== r.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/regions/${x.id}/` }));
  } else if (kind === 'hub-tier') {
    const t = id ? hubTiersMap.get(id) : undefined;
    if (!t) return <NotFound label="hub tier" id={id} />;
    title = t.name;
    eyebrow = 'Operational Hub Tier';
    description = t.description;
    items = dataset.airports.filter((a) => a.hub_tier_id === t.id);
    peers = dataset.hubTiers
      .filter((x) => x.id !== t.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/hub-tiers/${x.id}/` }));
  } else if (kind === 'runway-class') {
    const rc = id ? runwayClassesMap.get(id) : undefined;
    if (!rc) return <NotFound label="runway class" id={id} />;
    title = rc.name;
    eyebrow = 'Runway Length Class';
    description = rc.description;
    items = dataset.airports.filter((a) => a.runway_class_id === rc.id);
    peers = dataset.runwayClasses
      .filter((x) => x.id !== rc.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/runway-classes/${x.id}/` }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="era" id={id} />;
    title = e.name;
    eyebrow = 'Aviation Founding Era';
    description = e.description;
    items = dataset.airports.filter((a) => a.era_id === e.id);
    peers = dataset.eras
      .filter((x) => x.id !== e.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/eras/${x.id}/` }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Aviation Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Profiled international hubs and notable commercial airfields in ${c.name}, complete with IATA/ICAO codes, runway dimensions, elevation metrics, and route planning tools.`;
    items = dataset.airports.filter((a) => a.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/countries/${x.id}/` }));
  }

  const sortedItems = [...items].sort(
    (a, b) => b.annual_passengers_m - a.annual_passengers_m || a.rank - b.rank
  );
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapAirports =
    kind === 'country' && parentRegion
      ? dataset.airports.filter((a) => a.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Airport Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/airports/">Airports</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Airports</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Airports</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Annual Pax</dt>
            <dd>{formatPassengersShort(stats.totalPaxM)}</dd>
          </div>
          <div>
            <dt>Total Runways</dt>
            <dd>{stats.totalRunways}</dd>
          </div>
          <div>
            <dt>Avg Runway</dt>
            <dd>{formatRunwayShort(stats.avgRunwayM)}</dd>
          </div>
          <div>
            <dt>Avg Elevation</dt>
            <dd>{formatElevationShort(stats.avgElevationM)}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <AirportMap
          airports={mapAirports}
          focusAirport={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="airport-grid">
        {sortedItems.map((a) => (
          <AirportCard key={a.id} airport={a} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} airports ranked by annual passenger throughput`}
        headers={['Airport', 'IATA / ICAO', 'Country', 'Hub Tier', 'Runways', 'Longest Rwy', 'Elevation', 'Annual Pax']}
        rows={sortedItems.map((a) => ({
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

      <article className="editorial-card">
        <h2>Infrastructure &amp; Airspace Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in World Airport Index.</p>
        <Link to="/airports/" className="btn-primary">
          Browse All Airports
        </Link>
      </div>
    </div>
  );
}
