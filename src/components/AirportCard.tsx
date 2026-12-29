import { Link } from 'react-router-dom';
import {
  formatElevationShort,
  formatPassengersShort,
  formatRunwayShort,
  hubTiersMap,
} from '../data/db';
import type { Airport } from '../types';

interface Props {
  airport: Airport;
  showMetricBadge?: string;
}

export function AirportCard({ airport, showMetricBadge }: Props) {
  const tier = hubTiersMap.get(airport.hub_tier_id);
  const tierClass = `tier-pill tier-${airport.hub_tier_id}`;

  return (
    <Link to={`/airports/${airport.id}/`} className="airport-card">
      <div className="card-top">
        <span className="iata-badge">
          {airport.iata} <span className="icao-sub">{airport.icao}</span>
        </span>
        <span className={tierClass}>{showMetricBadge ?? tier?.name ?? airport.hub_tier_id}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{airport.name}</h3>
        <p className="card-location">
          {airport.city} &middot; {airport.country_name}
        </p>
        <p className="card-subtitle">
          #{airport.rank} Atlas &middot; {airport.runways_count} runway
          {airport.runways_count === 1 ? '' : 's'} &middot; Est. {airport.opened_year}
        </p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Annual Pax</dt>
          <dd>{formatPassengersShort(airport.annual_passengers_m)}</dd>
        </div>
        <div>
          <dt>Longest Rwy</dt>
          <dd>{formatRunwayShort(airport.longest_runway_m)}</dd>
        </div>
        <div>
          <dt>Elevation</dt>
          <dd>{formatElevationShort(airport.elevation_m)}</dd>
        </div>
      </dl>
    </Link>
  );
}
