import { Link, useParams } from 'react-router-dom';
import { AirportCard } from '../components/AirportCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  formatElevationShort,
  formatPassengersShort,
  formatRunwayShort,
  hubTiersMap,
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 World Airport Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings computed directly from our normalized 100-airport database—spanning
            the world’s busiest passenger mega-hubs, longest runways, highest-elevation mountain airfields, shortest
            STOL strips, and multi-runway complexes.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.airports)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.iata}</strong> &middot; {top.name} ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Measure World Airports Across Eight Distinct Lenses?</h2>
          <p>
            Annual passenger volume spotlights global connecting super-hubs like Atlanta, Dubai, Dallas/Fort Worth, and
            Tokyo Haneda—yet says nothing about the thin-air engineering required to operate jets at Daocheng Yading
            (4,411 m) or Qamdo Bamda (5,500 m runway). Likewise, runway-count leaders like Chicago O’Hare (8 runways)
            and Amsterdam Schiphol (6 runways) solve entirely different weather and airspace geometry challenges than
            slot-constrained twin-runway giants like London Heathrow or single-strip extreme fields like Saba and Lukla.
          </p>
          <p>
            Open any curated collection above to inspect ranked cards, a full responsive specifications table, regional
            distribution analysis, and methodology FAQs—or jump straight to the{' '}
            <Link to="/compare/">Airport Comparer &amp; Route Calculator</Link>.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.airports);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Airport Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="airport-grid">
        {items.map((a, idx) => (
          <AirportCard
            key={a.id}
            airport={a}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(a)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked specifications breakdown`}
        headers={['Airport', 'IATA / ICAO', 'Country', 'Hub Tier', list.metricLabel, 'Runways', 'Longest Rwy', 'Elevation']}
        rows={items.map((a) => ({
          key: a.id,
          header: <Link to={`/airports/${a.id}/`}>{a.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <span key="codes" className="mono sky-text">{a.iata} / {a.icao}</span>,
            <Link key="country" to={`/countries/${a.country_id}/`}>{a.country_name}</Link>,
            hubTiersMap.get(a.hub_tier_id)?.name ?? a.hub_tier_id,
            <span key="metric" className="mono amber-text">{list.getMetric(a)}</span>,
            <span key="rwyc" className="mono">{a.runways_count}</span>,
            <span key="rwyl" className="mono">{formatRunwayShort(a.longest_runway_m)}</span>,
            <span key="elev" className="mono">{formatElevationShort(a.elevation_m)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Operational Perspective</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="muted">
          Combined featured passenger traffic:{' '}
          {formatPassengersShort(items.reduce((acc, a) => acc + a.annual_passengers_m, 0))} / yr across these ten
          airports.
        </p>
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
