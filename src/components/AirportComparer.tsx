import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  airportsByIataMap,
  airportsMap,
  computeRouteMetrics,
  dataset,
  erasMap,
  estimateFlightTimes,
  formatElevation,
  formatPassengers,
  formatRunwayLength,
  hubTiersMap,
  runwayClassesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

const COMPARE_PRESETS: Array<[string, string, string]> = [
  ['ATL', 'DXB', 'ATL vs. DXB'],
  ['LHR', 'IST', 'LHR vs. IST'],
  ['ORD', 'DFW', 'ORD vs. DFW'],
  ['BPX', 'SAB', 'BPX (5,500 m) vs. SAB (400 m)'],
  ['DCY', 'AMS', 'DCY (+4,411 m) vs. AMS (-3 m)'],
];

export function AirportComparer({ initialLeftId, initialRightId }: Props) {
  const uid = useId();
  const defaultLeft =
    initialLeftId && airportsMap.has(initialLeftId)
      ? initialLeftId
      : airportsByIataMap.get('ATL')?.id ?? dataset.airports[0].id;
  const defaultRight =
    initialRightId && airportsMap.has(initialRightId)
      ? initialRightId
      : airportsByIataMap.get('DXB')?.id ?? dataset.airports[1].id;

  const [leftId, setLeftId] = useState(defaultLeft);
  const [rightId, setRightId] = useState(defaultRight);

  const left = airportsMap.get(leftId) ?? dataset.airports[0];
  const right = airportsMap.get(rightId) ?? dataset.airports[1];

  const sorted = useMemo(
    () => [...dataset.airports].sort((a, b) => a.iata.localeCompare(b.iata)),
    []
  );

  const route = computeRouteMetrics(left, right);
  const widebodyTime = estimateFlightTimes(route.km)[2];
  const maxRunway = Math.max(left.longest_runway_m, right.longest_runway_m, 1000);
  const maxPax = Math.max(left.annual_passengers_m, right.annual_passengers_m, 1);

  return (
    <section className="comparer-card" aria-label="Side-by-side airport comparer">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Technical Benchmark</p>
          <h2>Airport Comparer</h2>
          <p className="muted">
            Compare any two profiled airports across IATA/ICAO identifiers, passenger throughput, runway counts,
            longest runway length, elevation, terminals, and direct great-circle flight distance.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {COMPARE_PRESETS.map(([aCode, bCode, label]) => {
            const a = airportsByIataMap.get(aCode);
            const b = airportsByIataMap.get(bCode);
            if (!a || !b) return null;
            return (
              <button
                key={label}
                type="button"
                className={`filter-pill ${left.id === a.id && right.id === b.id ? 'active' : ''}`}
                onClick={() => {
                  setLeftId(a.id);
                  setRightId(b.id);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Airport A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={left.id}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((a) => (
              <option key={a.id} value={a.id}>
                {a.iata} ({a.icao}) — {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Airport B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={right.id}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((a) => (
              <option key={a.id} value={a.id}>
                {a.iata} ({a.icao}) — {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cmp-route-banner">
        <span>
          Direct Great-Circle Separation:{' '}
          <strong className="mono sky-text">
            {route.km.toLocaleString('en-US')} km ({route.miles.toLocaleString('en-US')} mi /{' '}
            {route.nm.toLocaleString('en-US')} NM)
          </strong>
        </span>
        <span className="muted">
          Est. Widebody Block Time:{' '}
          <strong className="mono amber-text">{widebodyTime.formattedTime}</strong>
        </span>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="iata-badge">
              {left.iata} <span className="icao-sub">{left.icao}</span>
            </span>
            <span className={`tier-pill tier-${left.hub_tier_id}`}>
              {hubTiersMap.get(left.hub_tier_id)?.name}
            </span>
          </div>
          <h3>
            <Link to={`/airports/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.city}, {left.country_name}
          </p>
          <p className="cmp-big-score mono">{formatPassengers(left.annual_passengers_m)}</p>
          <dl className="cmp-specs">
            <div><dt>Runways</dt><dd className="mono">{left.runways_count}</dd></div>
            <div><dt>Longest Runway</dt><dd className="mono">{formatRunwayLength(left.longest_runway_m)}</dd></div>
            <div><dt>Elevation</dt><dd className="mono">{formatElevation(left.elevation_m)}</dd></div>
            <div><dt>Terminals</dt><dd className="mono">{left.terminals_count}</dd></div>
            <div><dt>Runway Class</dt><dd>{runwayClassesMap.get(left.runway_class_id)?.name}</dd></div>
            <div><dt>Opened</dt><dd>{left.opened_year} ({erasMap.get(left.era_id)?.name})</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="iata-badge iata-badge-amber">
              {right.iata} <span className="icao-sub">{right.icao}</span>
            </span>
            <span className={`tier-pill tier-${right.hub_tier_id}`}>
              {hubTiersMap.get(right.hub_tier_id)?.name}
            </span>
          </div>
          <h3>
            <Link to={`/airports/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.city}, {right.country_name}
          </p>
          <p className="cmp-big-score mono amber-text">{formatPassengers(right.annual_passengers_m)}</p>
          <dl className="cmp-specs">
            <div><dt>Runways</dt><dd className="mono">{right.runways_count}</dd></div>
            <div><dt>Longest Runway</dt><dd className="mono">{formatRunwayLength(right.longest_runway_m)}</dd></div>
            <div><dt>Elevation</dt><dd className="mono">{formatElevation(right.elevation_m)}</dd></div>
            <div><dt>Terminals</dt><dd className="mono">{right.terminals_count}</dd></div>
            <div><dt>Runway Class</dt><dd>{runwayClassesMap.get(right.runway_class_id)?.name}</dd></div>
            <div><dt>Opened</dt><dd>{right.opened_year} ({erasMap.get(right.era_id)?.name})</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Scaled metrics comparison">
        <h3>Key Capacity &amp; Runway Metrics</h3>
        <div className="cmp-axis-row">
          <div className="cmp-axis-meta">
            <span className="mono sky-text">{left.longest_runway_m.toLocaleString('en-US')} m</span>
            <strong>Longest Runway</strong>
            <span className="mono amber-text">{right.longest_runway_m.toLocaleString('en-US')} m</span>
          </div>
          <div className="cmp-axis-bars">
            <progress className="metric-progress" max={maxRunway} value={left.longest_runway_m}>
              {left.iata}: {left.longest_runway_m} meters
            </progress>
            <progress className="metric-progress progress-amber" max={maxRunway} value={right.longest_runway_m}>
              {right.iata}: {right.longest_runway_m} meters
            </progress>
          </div>
        </div>

        <div className="cmp-axis-row">
          <div className="cmp-axis-meta">
            <span className="mono sky-text">{formatPassengers(left.annual_passengers_m)}</span>
            <strong>Annual Passenger Throughput</strong>
            <span className="mono amber-text">{formatPassengers(right.annual_passengers_m)}</span>
          </div>
          <div className="cmp-axis-bars">
            <progress className="metric-progress" max={maxPax} value={left.annual_passengers_m}>
              {left.iata}: {left.annual_passengers_m} million passengers
            </progress>
            <progress className="metric-progress progress-amber" max={maxPax} value={right.annual_passengers_m}>
              {right.iata}: {right.annual_passengers_m} million passengers
            </progress>
          </div>
        </div>

        <div className="cmp-axis-row">
          <div className="cmp-axis-meta">
            <span className="mono sky-text">{left.runways_count}</span>
            <strong>Active Runways</strong>
            <span className="mono amber-text">{right.runways_count}</span>
          </div>
          <div className="cmp-axis-bars">
            <progress className="metric-progress" max={8} value={left.runways_count}>
              {left.iata}: {left.runways_count} runways
            </progress>
            <progress className="metric-progress progress-amber" max={8} value={right.runways_count}>
              {right.iata}: {right.runways_count} runways
            </progress>
          </div>
        </div>
      </section>
    </section>
  );
}
