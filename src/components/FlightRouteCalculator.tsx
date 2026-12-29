import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  airportsByIataMap,
  airportsMap,
  computeRouteMetrics,
  dataset,
  estimateFlightTimes,
  formatRunwayShort,
} from '../data/db';
import { AirportMap } from './AirportMap';

interface Props {
  initialOriginId?: string;
  initialDestId?: string;
  compactHeader?: boolean;
}

const ROUTE_PRESETS: Array<[string, string, string]> = [
  ['JFK', 'LHR', 'JFK → LHR'],
  ['SIN', 'JFK', 'SIN → JFK (Ultra-Long)'],
  ['DXB', 'SYD', 'DXB → SYD'],
  ['LAX', 'HND', 'LAX → HND'],
  ['SXM', 'SAB', 'SXM → SAB (45 km Hop)'],
  ['LPB', 'BOG', 'LPB → BOG (Andean)'],
];

function defaultDestinationFor(originId: string): string {
  const lhr = airportsByIataMap.get('LHR')?.id ?? dataset.airports[4].id;
  const jfk = airportsByIataMap.get('JFK')?.id ?? dataset.airports[18].id;
  return originId === lhr ? jfk : lhr;
}

export function FlightRouteCalculator({
  initialOriginId,
  initialDestId,
  compactHeader = false,
}: Props) {
  const uid = useId();
  const resolvedOrigin =
    initialOriginId && airportsMap.has(initialOriginId)
      ? initialOriginId
      : airportsByIataMap.get('JFK')?.id ?? dataset.airports[0].id;
  const resolvedDest =
    initialDestId && airportsMap.has(initialDestId) && initialDestId !== resolvedOrigin
      ? initialDestId
      : defaultDestinationFor(resolvedOrigin);

  const [originId, setOriginId] = useState(resolvedOrigin);
  const [destId, setDestId] = useState(resolvedDest);

  const origin = airportsMap.get(originId) ?? dataset.airports[0];
  const dest = airportsMap.get(destId) ?? dataset.airports[1];

  const sortedAirports = useMemo(
    () => [...dataset.airports].sort((a, b) => a.iata.localeCompare(b.iata)),
    []
  );

  const metrics = computeRouteMetrics(origin, dest);
  const flightTimes = estimateFlightTimes(metrics.km);

  return (
    <section className="route-calc-card" aria-label="Great-circle flight route calculator">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Great-Circle Route Planner</p>
          <h2>
            {compactHeader
              ? `Flight Distance & Block Time from ${origin.iata}`
              : 'Great-Circle Flight Route Calculator'}
          </h2>
          <p className="muted">
            Select any two of the 100 profiled airports to compute exact spherical Haversine distance in kilometers,
            statute miles, and nautical miles, inspect estimated block times across three cruise profiles, and plot the
            geodesic arc on the world radar map.
          </p>
        </div>
        <div className="pill-rail" aria-label="Popular flight route presets">
          {ROUTE_PRESETS.map(([aIata, bIata, label]) => {
            const a = airportsByIataMap.get(aIata);
            const b = airportsByIataMap.get(bIata);
            if (!a || !b) return null;
            const active = origin.id === a.id && dest.id === b.id;
            return (
              <button
                key={label}
                type="button"
                className={`filter-pill ${active ? 'active' : ''}`}
                onClick={() => {
                  setOriginId(a.id);
                  setDestId(b.id);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="route-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-origin`}>Origin Airport</label>
          <select
            id={`${uid}-origin`}
            className="select-input"
            value={origin.id}
            onChange={(e) => setOriginId(e.target.value)}
          >
            {sortedAirports.map((a) => (
              <option key={a.id} value={a.id}>
                {a.iata} ({a.icao}) — {a.name} ({a.city})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-secondary swap-btn"
          aria-label="Swap origin and destination airports"
          onClick={() => {
            setOriginId(dest.id);
            setDestId(origin.id);
          }}
        >
          ⇄ Swap
        </button>

        <div className="picker-field">
          <label htmlFor={`${uid}-dest`}>Destination Airport</label>
          <select
            id={`${uid}-dest`}
            className="select-input"
            value={dest.id}
            onChange={(e) => setDestId(e.target.value)}
          >
            {sortedAirports.map((a) => (
              <option key={a.id} value={a.id}>
                {a.iata} ({a.icao}) — {a.name} ({a.city})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="route-summary-strip">
        <div className="route-endpoints">
          <Link to={`/airports/${origin.id}/`} className="route-code-box origin-box">
            <strong>{origin.iata}</strong>
            <span>{origin.city}</span>
            <small className="mono">{formatRunwayShort(origin.longest_runway_m)} rwy</small>
          </Link>
          <div className="route-dist-readout">
            <span className="eyebrow">Great-Circle Distance</span>
            <strong className="mono">{metrics.km.toLocaleString('en-US')} km</strong>
            <span className="mono muted">
              {metrics.miles.toLocaleString('en-US')} mi &middot; {metrics.nm.toLocaleString('en-US')} NM
            </span>
          </div>
          <Link to={`/airports/${dest.id}/`} className="route-code-box dest-box">
            <strong>{dest.iata}</strong>
            <span>{dest.city}</span>
            <small className="mono">{formatRunwayShort(dest.longest_runway_m)} rwy</small>
          </Link>
        </div>

        <div className="cruise-grid">
          {flightTimes.map((ft) => (
            <div key={ft.id} className={`cruise-card ${ft.suitable ? 'cruise-ok' : 'cruise-stop'}`}>
              <div className="cruise-top">
                <strong>{ft.label}</strong>
                <span className="mono muted">{ft.cruiseKmh} km/h</span>
              </div>
              <p className="cruise-time mono">{ft.formattedTime}</p>
              <p className="cruise-aircraft muted">{ft.aircraftExamples}</p>
              <p className="cruise-note">{ft.rangeNote}</p>
            </div>
          ))}
        </div>
        <p className="muted route-disclaimer">
          Block times include nominal taxi, climb, and approach allowances (+20 to +30 min) under still-air ISA
          conditions; actual schedules vary with jet-stream headwinds/tailwinds and airway routing.
        </p>
      </div>

      <AirportMap
        airports={dataset.airports}
        routeArc={{ from: origin, to: dest }}
        height={390}
        defaultZoom={false}
      />
    </section>
  );
}
