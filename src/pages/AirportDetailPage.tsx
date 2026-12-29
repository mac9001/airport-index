import { Link, useParams } from 'react-router-dom';
import { AirportMap } from '../components/AirportMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { FlightRouteCalculator } from '../components/FlightRouteCalculator';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { RunwayScaleTool } from '../components/RunwayScaleTool';
import {
  airportsMap,
  dataset,
  erasMap,
  formatCoords,
  formatElevation,
  formatElevationShort,
  formatPassengers,
  formatPassengersShort,
  formatRunwayLength,
  formatRunwayShort,
  getAirportStandings,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  hubTiersMap,
  regionsMap,
  runwayClassesMap,
} from '../data/db';
import { buildAirportEditorial, buildAirportFaqs } from '../data/prose';
import { getAirportMedia } from '../lib/media';

export function AirportDetailPage() {
  const { id } = useParams();
  const airport = id ? airportsMap.get(id) : undefined;

  if (!airport) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Airport Not Found</h1>
          <p className="muted">We could not locate an airport matching “{id}” in the atlas.</p>
          <Link to="/airports/" className="btn-primary">
            Return to All Airports
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(airport.region_id);
  const tier = hubTiersMap.get(airport.hub_tier_id);
  const runwayClass = runwayClassesMap.get(airport.runway_class_id);
  const era = erasMap.get(airport.era_id);
  const standings = getAirportStandings(airport);
  const editorial = buildAirportEditorial(airport);
  const faqs = buildAirportFaqs(airport);
  const media = getAirportMedia(airport.id);

  const regionalPeers = dataset.airports.filter((a) => a.region_id === airport.region_id);
  const tierPeers = dataset.airports
    .filter((a) => a.hub_tier_id === airport.hub_tier_id && a.id !== airport.id)
    .sort(
      (a, b) =>
        Math.abs(a.longest_runway_m - airport.longest_runway_m) -
        Math.abs(b.longest_runway_m - airport.longest_runway_m)
    )
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Airport Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${airport.region_id}/`}>{region?.name ?? airport.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${airport.country_id}/`}>{airport.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">
          {airport.iata} &middot; {airport.name}
        </span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          {media ? (
            <img src={media.image640} alt={`${airport.name} (${airport.iata})`} loading="eager" />
          ) : (
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="#071019" stroke="#0ea5e9" strokeWidth="2" />
              <circle cx="32" cy="32" r="18" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="3 3" />
              <path
                d="M32 14L35.2 27.2L48 32.2V35.8L35.2 33.4L34.2 43.8L40 47.2V49.8L32 47.8L24 49.8V47.2L29.8 43.8L28.8 33.4L16 35.8V32.2L28.8 27.2L32 14Z"
                fill="#eef6ff"
              />
              <circle cx="32" cy="32" r="2.2" fill="#f59e0b" />
            </svg>
          )}
          <span className="detail-iata-big">{airport.iata}</span>
          <span className="detail-icao-sub">ICAO {airport.icao}</span>
          <span className={`tier-pill tier-${airport.hub_tier_id}`}>
            {tier?.name ?? airport.hub_tier_id}
          </span>
          <span className="pill-tag">Atlas #{airport.rank}</span>
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {airport.city}, {airport.country_name}
          </p>
          <h1>{airport.name}</h1>
          <div className="detail-pills">
            <Link to={`/hub-tiers/${airport.hub_tier_id}/`} className="pill-tag link-pill">
              {tier?.name ?? airport.hub_tier_id}
            </Link>
            <Link to={`/runway-classes/${airport.runway_class_id}/`} className="pill-tag link-pill">
              {runwayClass?.name ?? airport.runway_class_id}
            </Link>
            <Link to={`/eras/${airport.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? airport.era_id}
            </Link>
            <Link to={`/regions/${airport.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? airport.region_name}
            </Link>
          </div>
          <p className="detail-lead">{airport.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Annual Passengers</dt>
              <dd className="mono sky-text">{formatPassengers(airport.annual_passengers_m)}</dd>
            </div>
            <div>
              <dt>Longest Runway</dt>
              <dd className="mono">{formatRunwayLength(airport.longest_runway_m)}</dd>
            </div>
            <div>
              <dt>Airfield Elevation</dt>
              <dd className="mono">{formatElevation(airport.elevation_m)}</dd>
            </div>
            <div>
              <dt>Runways / Terminals</dt>
              <dd className="mono">
                {airport.runways_count} rwy &middot; {airport.terminals_count} term
              </dd>
            </div>
            <div>
              <dt>Opened</dt>
              <dd className="mono">{airport.opened_year}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(airport.lat, airport.lon)}</dd>
            </div>
            <div>
              <dt>Hub / Key Airlines</dt>
              <dd>{airport.hub_airlines}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${airport.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global aviation rankings">
        <Link to="/lists/busiest-passenger-hubs/" className="standing-tile">
          <span>Passenger Rank</span>
          <strong>#{standings.passengerRank}</strong>
          <small>{formatPassengersShort(airport.annual_passengers_m)} / yr</small>
        </Link>
        <Link to="/lists/longest-runways/" className="standing-tile">
          <span>Runway Length Rank</span>
          <strong>#{standings.runwayRank}</strong>
          <small>{formatRunwayShort(airport.longest_runway_m)} longest</small>
        </Link>
        <Link to="/lists/highest-elevation/" className="standing-tile">
          <span>Elevation Rank</span>
          <strong>#{standings.elevationRank}</strong>
          <small>{formatElevationShort(airport.elevation_m)} MSL</small>
        </Link>
        <Link to={`/eras/${airport.era_id}/`} className="standing-tile">
          <span>Founding Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>Opened {airport.opened_year}</small>
        </Link>
        <Link to={`/regions/${airport.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
        <Link to={`/hub-tiers/${airport.hub_tier_id}/`} className="standing-tile">
          <span>Hub Tier Rank</span>
          <strong>
            #{standings.tierRank}/{standings.tierTotal}
          </strong>
          <small>{tier?.name}</small>
        </Link>
      </section>

      <RunwayScaleTool airport={airport} />

      <FlightRouteCalculator key={airport.id} initialOriginId={airport.id} compactHeader />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Airfield Position</p>
            <h2>Regional Radar Map &amp; Nearby Peers</h2>
          </div>
          <Link to="/compare/">Open side-by-side Airport Comparer &rarr;</Link>
        </div>
        <AirportMap airports={regionalPeers} focusAirport={airport} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Engineering &amp; Operations Dossier</p>
        <h2>Airfield Design, Flight Operations &amp; Regional Context</h2>
        <p>{airport.engineering_note}</p>
        <p>{airport.operations_note}</p>
        <p>{editorial.performanceAnalysis}</p>
        <h3>{editorial.labels.tier} Role</h3>
        <p>{editorial.tierGuide}</p>
        <h3>Runway Class: {editorial.labels.runwayClass}</h3>
        <p>{editorial.runwayClassGuide}</p>
        <h3>{editorial.labels.era} Heritage</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Regional Airspace: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.infrastructure}</p>
      </article>

      {tierPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Other {tier?.name ?? airport.hub_tier_id} Airports</h2>
            </div>
            <Link to={`/hub-tiers/${airport.hub_tier_id}/`}>View all in tier &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${tier?.name ?? airport.hub_tier_id} airports`}
            headers={['Airport', 'IATA', 'Country', 'Runways', 'Longest Rwy', 'Elevation', 'Annual Pax']}
            rows={tierPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/airports/${p.id}/`}>{p.name}</Link>,
              numericIndices: [3, 4, 5, 6],
              cells: [
                <span key="iata" className="mono sky-text">{p.iata}</span>,
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="rwyc" className="mono">{p.runways_count}</span>,
                <span key="rwyl" className="mono">{formatRunwayShort(p.longest_runway_m)}</span>,
                <span key="elev" className="mono">{formatElevationShort(p.elevation_m)}</span>,
                <span key="pax" className="mono">{formatPassengersShort(p.annual_passengers_m)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {airport.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {airport.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag sky-pill">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${airport.name} (${airport.iata}) — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
