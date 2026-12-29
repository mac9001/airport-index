import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords, formatElevationShort, formatPassengersShort, formatRunwayShort } from '../data/db';
import type { Airport } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  airports: Airport[];
  focusAirport?: Airport;
  routeArc?: { from: Airport; to: Airport };
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

function pinRadius(annualPaxM: number): number {
  if (annualPaxM >= 75) return 5.6;
  if (annualPaxM >= 45) return 4.7;
  if (annualPaxM >= 15) return 3.9;
  return 3.2;
}

export function AirportMap({
  airports,
  focusAirport,
  routeArc,
  height = 410,
  defaultZoom = Boolean(focusAirport),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusAirport) && !routeArc;
  const canZoomCollection = !focusAirport && !routeArc && airports.length > 0 && airports.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `ai-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusAirport && !routeArc) {
      const spanLat = 17;
      const spanLon = 30;
      const s = Math.max(-80, focusAirport.lat - spanLat);
      const n = Math.min(82, focusAirport.lat + spanLat);
      const w = Math.max(-178, focusAirport.lon - spanLon);
      const e = Math.min(178, focusAirport.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && airports.length > 0 && canZoomCollection) {
      const lats = airports.map((a) => a.lat);
      const lons = airports.map((a) => a.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [
                  Math.max(-178, Math.min(...lons) - lonPad),
                  Math.max(-80, Math.min(...lats) - latPad),
                ],
                [
                  Math.min(178, Math.max(...lons) + lonPad),
                  Math.min(82, Math.max(...lats) + latPad),
                ],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusAirport, routeArc, airports, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const routePath = routeArc
    ? path({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [
            [routeArc.from.lon, routeArc.from.lat],
            [routeArc.to.lon, routeArc.to.lat],
          ],
        },
      }) ?? ''
    : '';

  const osmUrl = focusAirport
    ? `https://www.openstreetmap.org/?mlat=${focusAirport.lat}&mlon=${focusAirport.lon}#map=13/${focusAirport.lat}/${focusAirport.lon}`
    : '';

  const focusXY = focusAirport ? project(focusAirport.lon, focusAirport.lat) : null;
  const fromXY = routeArc ? project(routeArc.from.lon, routeArc.from.lat) : null;
  const toXY = routeArc ? project(routeArc.to.lon, routeArc.to.lat) : null;

  const routeIds = new Set(routeArc ? [routeArc.from.id, routeArc.to.id] : []);

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusAirport
              ? `Radar lock: ${focusAirport.iata} (${focusAirport.icao}) with regional peers`
              : `${airports.length} airport${airports.length === 1 ? '' : 's'} plotted · circle size scaled by passenger volume`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            routeArc
              ? `Great-circle aviation route map from ${routeArc.from.iata} to ${routeArc.to.iata}`
              : focusAirport
                ? `Natural Earth aviation radar map centered on ${focusAirport.name} (${focusAirport.iata})`
                : `Natural Earth world map showing ${airports.length} global airports`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            {routePath && (
              <g>
                <path className="map-route-glow" d={routePath} />
                <path className="map-route-arc" d={routePath} />
              </g>
            )}

            <g>
              {airports
                .filter((a) => a.id !== focusAirport?.id && !routeIds.has(a.id))
                .map((a) => {
                  const xy = project(a.lon, a.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const r = pinRadius(a.annual_passengers_m);
                  const isExtreme = a.hub_tier_id === 'extreme-iconic-strip';
                  const isMega = a.hub_tier_id === 'global-mega-hub';
                  return (
                    <Link key={a.id} to={`/airports/${a.id}/`}>
                      <circle
                        className={
                          isExtreme
                            ? 'map-pin-extreme'
                            : isMega
                              ? 'map-pin-mega'
                              : 'map-pin-peer'
                        }
                        cx={xy[0]}
                        cy={xy[1]}
                        r={r}
                      >
                        <title>{`${a.iata} (${a.icao}) · ${a.name} — ${formatPassengersShort(a.annual_passengers_m)} pax, ${formatRunwayShort(a.longest_runway_m)} rwy`}</title>
                      </circle>
                      {(isZoomed || airports.length <= 16) && (
                        <text
                          x={xy[0] + r + 3}
                          y={xy[1] + 3}
                          className="map-iata-tag"
                        >
                          {a.iata}
                        </text>
                      )}
                    </Link>
                  );
                })}
            </g>

            {routeArc && fromXY && (
              <g transform={`translate(${fromXY[0]},${fromXY[1]})`}>
                <circle className="map-pin-halo" r={14} />
                <circle className="map-pin-origin" r={5.5}>
                  <title>{`Origin: ${routeArc.from.iata} — ${routeArc.from.name}`}</title>
                </circle>
                <rect x={8} y={-10} width={34} height={16} rx={4} className="map-callout-bg" />
                <text x={25} y={2} textAnchor="middle" className="map-callout-text">
                  {routeArc.from.iata}
                </text>
              </g>
            )}

            {routeArc && toXY && (
              <g transform={`translate(${toXY[0]},${toXY[1]})`}>
                <circle className="map-pin-halo-amber" r={14} />
                <circle className="map-pin-dest" r={5.5}>
                  <title>{`Destination: ${routeArc.to.iata} — ${routeArc.to.name}`}</title>
                </circle>
                <rect x={8} y={-10} width={34} height={16} rx={4} className="map-callout-bg-amber" />
                <text x={25} y={2} textAnchor="middle" className="map-callout-text-amber">
                  {routeArc.to.iata}
                </text>
              </g>
            )}

            {!routeArc && focusAirport && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={19} />
                <circle className="map-pin-ring" r={11} />
                <circle className="map-pin-active" r={5.5}>
                  <title>{`${focusAirport.iata} (${focusAirport.icao}) — ${formatCoords(focusAirport.lat, focusAirport.lon)}`}</title>
                </circle>
                <rect x={12} y={-11} width={40} height={18} rx={4} className="map-callout-bg" />
                <text x={32} y={2} textAnchor="middle" className="map-callout-text">
                  {focusAirport.iata}
                </text>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusAirport && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>
              {focusAirport.name} ({focusAirport.iata}/{focusAirport.icao})
            </strong>
            <span className="muted">
              {' '}
              &middot; {focusAirport.city}, {focusAirport.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusAirport.lat, focusAirport.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusAirport.region_name}</span>
              <span> &middot; Elevation {formatElevationShort(focusAirport.elevation_m)}</span>
              <span> &middot; Longest runway {formatRunwayShort(focusAirport.longest_runway_m)}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
