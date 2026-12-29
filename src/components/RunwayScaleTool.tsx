import { useState } from 'react';
import {
  formatElevation,
  getDensityAltitudeNote,
  metersToFeet,
} from '../data/db';
import type { Airport } from '../types';

interface Props {
  airport: Airport;
}

interface Benchmark {
  id: string;
  label: string;
  sublabel: string;
  meters: number;
  kind: 'aircraft' | 'airport';
}

const BENCHMARKS: Benchmark[] = [
  { id: 'twin-otter', label: 'STOL Twin Otter', sublabel: 'Short-field turboprop min', meters: 400, kind: 'aircraft' },
  { id: 'narrowbody', label: 'Narrowbody A320 / 737', sublabel: 'Standard sea-level takeoff', meters: 2100, kind: 'aircraft' },
  { id: 'a380', label: 'Widebody Airbus A380', sublabel: 'Typical international takeoff', meters: 3000, kind: 'aircraft' },
  { id: 'b777', label: 'Loaded Boeing 777-300ER', sublabel: 'Max gross weight long-haul', meters: 3200, kind: 'aircraft' },
  { id: 'dcy', label: 'Daocheng Yading (DCY)', sublabel: '4,411 m high-altitude strip', meters: 4200, kind: 'airport' },
  { id: 'bpx', label: 'Qamdo Bamda (BPX)', sublabel: 'World record paved runway', meters: 5500, kind: 'airport' },
];

export function RunwayScaleTool({ airport }: Props) {
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const maxScaleM = 5600;
  const da = getDensityAltitudeNote(airport.elevation_m);

  const fmt = (m: number) =>
    unit === 'm'
      ? `${m.toLocaleString('en-US')} m`
      : `${metersToFeet(m).toLocaleString('en-US')} ft`;

  const rows = [
    {
      id: `selected-${airport.id}`,
      label: `${airport.iata} · ${airport.name}`,
      sublabel: `${airport.runways_count} runway${airport.runways_count === 1 ? '' : 's'} · Elev. ${formatElevation(airport.elevation_m)}`,
      meters: airport.longest_runway_m,
      isSelected: true,
      kind: 'selected' as const,
    },
    ...BENCHMARKS.map((b) => ({ ...b, isSelected: false })),
  ];

  const barLeft = 228;
  const barMaxW = 470;
  const rowH = 42;
  const svgH = 48 + rows.length * rowH + 26;

  return (
    <section className="runway-tool-card" aria-label="True-scale runway length and elevation visualizer">
      <div className="runway-tool-head">
        <div>
          <p className="eyebrow">Runway Scale &amp; Density-Altitude Visualizer</p>
          <h2>
            {airport.iata} Longest Runway: {fmt(airport.longest_runway_m)}
          </h2>
          <p className="muted">
            True-scale horizontal comparison of {airport.name}’s longest strip against commercial aircraft takeoff requirements and world-record high-altitude pavements.
          </p>
        </div>
        <div className="mode-switcher" role="group" aria-label="Length unit toggle">
          <button
            type="button"
            className={`tab-btn ${unit === 'm' ? 'active' : ''}`}
            onClick={() => setUnit('m')}
          >
            Metric (m)
          </button>
          <button
            type="button"
            className={`tab-btn ${unit === 'ft' ? 'active' : ''}`}
            onClick={() => setUnit('ft')}
          >
            Imperial (ft)
          </button>
        </div>
      </div>

      <div className="runway-svg-wrap">
        <svg
          viewBox={`0 0 790 ${svgH}`}
          className="runway-svg"
          role="img"
          aria-label={`Scale comparison showing ${airport.name} runway at ${fmt(airport.longest_runway_m)} alongside six aviation benchmarks up to 5,500 meters`}
        >
          {[0, 1000, 2000, 3000, 4000, 5000, 5500].map((tick) => {
            const x = barLeft + (tick / maxScaleM) * barMaxW;
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={24}
                  x2={x}
                  y2={svgH - 28}
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeDasharray="3 4"
                />
                <text x={x} y={16} textAnchor="middle" className="rwy-axis-text">
                  {unit === 'm' ? `${tick}` : `${metersToFeet(tick).toLocaleString('en-US')}`}
                </text>
              </g>
            );
          })}

          {rows.map((row, idx) => {
            const y = 38 + idx * rowH;
            const w = Math.max(12, (row.meters / maxScaleM) * barMaxW);
            const barClass = row.isSelected
              ? 'rwy-bar-selected'
              : row.kind === 'airport'
                ? 'rwy-bar-record'
                : 'rwy-bar-aircraft';
            const canAccommodate = !row.isSelected && row.kind === 'aircraft' && airport.longest_runway_m >= row.meters;

            return (
              <g key={row.id} transform={`translate(0, ${y})`}>
                <text x={barLeft - 12} y={12} textAnchor="end" className={row.isSelected ? 'rwy-label-selected' : 'rwy-label'}>
                  {row.label.length > 29 ? `${row.label.slice(0, 28)}…` : row.label}
                </text>
                <text x={barLeft - 12} y={26} textAnchor="end" className="rwy-sublabel">
                  {row.sublabel.length > 35 ? `${row.sublabel.slice(0, 34)}…` : row.sublabel}
                </text>

                <rect x={barLeft} y={4} width={barMaxW} height={22} rx={4} className="rwy-track" />
                <rect x={barLeft} y={4} width={w} height={22} rx={4} className={barClass} />

                {/* Runway threshold & centerline markings */}
                <line
                  x1={barLeft + 6}
                  y1={15}
                  x2={barLeft + Math.max(8, w - 6)}
                  y2={15}
                  stroke={row.isSelected ? '#071019' : 'rgba(226, 241, 255, 0.45)'}
                  strokeWidth={row.isSelected ? 1.6 : 1}
                  strokeDasharray="6 5"
                />

                <text x={barLeft + w + 8} y={19} className={row.isSelected ? 'rwy-val-selected' : 'rwy-val'}>
                  {fmt(row.meters)}
                  {canAccommodate ? ' ✓' : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="density-callout">
        <div className="density-head">
          <span className="pill-tag sky-pill">Elevation: {formatElevation(airport.elevation_m)}</span>
          <span className="pill-tag amber-pill">{da.category}</span>
          {da.takeoffPenaltyPct > 0 && (
            <span className="pill-tag">Est. Takeoff Roll Factor: +{da.takeoffPenaltyPct}%</span>
          )}
        </div>
        <p className="muted">{da.note}</p>
      </div>
    </section>
  );
}
