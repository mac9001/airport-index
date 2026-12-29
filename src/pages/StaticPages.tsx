import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About World Airport Index</h1>
        <p>
          World Airport Index is an open-data global aviation atlas profiling{' '}
          <strong>{dataset.counts.airports} major international mega-hubs and iconic extreme airfields</strong> across{' '}
          <strong>{dataset.counts.countries} countries and territories</strong> spanning all six inhabited continents.
          Built as part of the <a href="https://mainindex.fun">mainindex.fun</a> reference network, it approaches civil
          aviation infrastructure as a measurable engineering and geographic record.
        </p>

        <h2>Normalized SQLite Architecture</h2>
        <p>
          Every airport entry originates in normalized relational CSV seed tables compiled into SQLite with strict
          foreign-key constraints, unique 3-letter IATA and 4-letter ICAO codes, coordinate bounds, and automatic
          runway-class and founding-era verification. Measurements capture active runway counts, longest paved runway
          length (in meters and feet), airfield elevation above or below sea level, primary passenger terminal counts,
          recent annual passenger throughput, opening year, and principal hub carriers.
        </p>

        <h2>Runway Scale &amp; Great-Circle Route Tools</h2>
        <p>
          To help travelers, students, and aviation enthusiasts visualize real-world flight physics, every airport
          dossier features two interactive instruments: the <strong>Runway Scale &amp; Density-Altitude Visualizer</strong>{' '}
          compares the airport’s longest strip true-to-scale against aircraft takeoff benchmarks (from a 400 m STOL Twin
          Otter up to a loaded Boeing 777-300ER and Qamdo Bamda’s 5,500 m Tibetan runway), while the{' '}
          <strong>Great-Circle Flight Route Calculator</strong> computes exact spherical Haversine distances (`km`, `mi`,
          `NM`), plots geodesic arcs on Natural Earth vector maps, and estimates block times across regional turboprop,
          narrowbody jet, and long-haul widebody cruise profiles.
        </p>

        <h2>Sources, Mapping &amp; Network Cross-Links</h2>
        <p>
          Airport specifications, traffic figures, coordinates, and engineering notes are compiled from public
          aeronautical information publications (AIPs), Airports Council International (ACI) traffic reports, official
          airport authority releases, and encyclopedic references. Maps render client-side from public-domain Natural
          Earth 110m vector boundaries via <code>d3-geo</code> and <code>topojson-client</code>, linking to
          OpenStreetMap for airfield layout inspection and connecting sibling dossiers across Landmark Index, Bridge
          Index, Megamachine Index, and Mountain Index.
        </p>
        <p>
          Spotted a newly opened runway extension, updated passenger tally, or terminal expansion? Let us know via our{' '}
          <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Airfield Updates</p>
        <h1>Contact World Airport Index</h1>
        <p>
          Aviation infrastructure evolves constantly as new parallel runways, midfield satellite terminals, and
          greenfield super-hubs come online. We welcome factual corrections, updated ACI annual passenger totals, runway
          re-commissioning notes, broken cross-link reports, and suggestions for future regional airport coverage.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/airport-index/issues" target="_blank" rel="noreferrer">
              mac9001/airport-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Verification</h2>
        <p>
          Because every route in World Airport Index builds deterministically from our normalized CSV tables in{' '}
          <code>db/seed/</code>, the quickest way to validate an update is to share the airport’s IATA/ICAO code or URL
          slug, the specific field to update (such as longest runway length, runway count, elevation, terminal count,
          hub airlines, or annual passenger volume), and a public primary source such as an official airport authority
          press release, national AIP chart, or ACI annual report.
        </p>
        <h2>Editorial Scope &amp; Nomination Criteria</h2>
        <p>
          World Airport Index currently profiles 100 civilian commercial airports selected to balance global passenger
          volume across all six inhabited continents with aviation’s most technically extraordinary mountain, island,
          steep-approach, and short-runway commercial strips. When reviewing nominations for future expansion batches,
          we prioritize airports with active scheduled commercial airline service, documented runway engineering or
          high-altitude operational significance, verified WGS84 coordinates, and reliable public annual traffic
          reporting. Strictly military air bases and private general-aviation airstrips without scheduled commercial
          service fall outside the current catalog scope.
        </p>
        <h2>Cross-Links &amp; Technical Issue Reports</h2>
        <p>
          If you notice an outdated hub airline assignment, a newly commissioned parallel runway or terminal complex, a
          broken cross-link to Landmark Index, Bridge Index, Megamachine Index, or Mountain Index, or a display issue
          with the Runway Scale Visualizer or Great-Circle Flight Route Calculator on your device, please include the
          exact route path (for example, <code>/airports/hartsfield-jackson-atlanta/</code>) in your message so our
          maintainers can reproduce and patch the record efficiently.
        </p>
        <h2>Network &amp; Privacy Notes</h2>
        <p>
          Feedback is reviewed in batches as part of maintaining the wider{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network. Emails are used strictly to verify data
          updates and answer your message; we never sell, share, or add reader addresses to marketing mailing lists.
          Review our <Link to="/privacy/">Privacy Policy</Link> and <Link to="/terms/">Terms of Use</Link>, or return
          to the <Link to="/airports/">complete 100-airport directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          World Airport Index is a static informational aviation reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, flight booking
          checkouts, comment boards, or personal data collection forms inside the site interface.
        </p>
        <h2>Hosting &amp; Infrastructure Logs</h2>
        <p>
          Our static HTML pages, stylesheets, JSON datasets, and Natural Earth vector maps are served via Cloudflare
          Workers static assets. Like standard web infrastructure providers, Cloudflare may transiently process basic
          network request metadata—such as IP addresses, requested paths, browser user agents, and timestamps—solely to
          deliver content reliably, mitigate abusive traffic, and preserve uptime.
        </p>
        <h2>Analytics &amp; Advertising</h2>
        <p>
          When configured on the production domain via build-time environment variables, this site may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may set cookies or read browser
          identifiers to measure aggregate readership and serve relevant advertising under Google’s privacy policies.
          You can control or block third-party cookies directly in your browser settings or manage Google ad preferences
          through your Google account controls.
        </p>
        <h2>External Reference Links</h2>
        <p>
          Airport dossiers include outbound links to Wikipedia, OpenStreetMap, and companion reference indexes within
          the mainindex.fun network. Navigating to an external website places you under that site’s independent privacy
          policy and terms of service.
        </p>
        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because World Airport Index collects no account registrations, user uploads, or mailing-list signups, it does
          not knowingly collect personal information from children or maintain visitor profiles. Visitors in regions
          with data-protection frameworks—including the EEA, United Kingdom, and California—may control third-party
          cookies through browser settings or request deletion of any voluntary email sent to our editorial inbox.
        </p>
        <h2>Email Correspondence &amp; Revisions</h2>
        <p>
          If you voluntarily email a factual correction or technical question, your email address and message are used
          exclusively to investigate and reply to your inquiry. We may update this Privacy Policy whenever hosting or
          analytics settings change, updating the revision date above. Reach us anytime via our{' '}
          <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to World Airport Index. By accessing or browsing this website, you agree to use its pages, datasets,
          maps, and interactive calculators solely for lawful educational, geographical, and general informational
          reference purposes.
        </p>
        <h2>Not for Operational Flight Planning or Navigation</h2>
        <p>
          <strong>Important aviation disclaimer:</strong> Coordinates, airfield elevations, runway lengths, density
          altitude estimates, great-circle distances, and block flight-time calculations presented on World Airport
          Index are for general educational and reference comparison only. They are <em>never</em> a substitute for
          certified Aeronautical Information Publications (AIPs), active NOTAMs, official ICAO/FAA/EASA charts,
          aircraft flight manuals, or licensed flight dispatch systems. Do not use any data on this website for real-world
          aircraft navigation or operational decision-making.
        </p>
        <h2>Data Accuracy &amp; Annual Traffic Estimates</h2>
        <p>
          Annual passenger totals, runway configurations, and terminal counts reflect publicly reported reference
          figures and may lag ongoing construction, temporary runway closures, or airline hub reorganizations. Figures
          should be treated as carefully researched comparative snapshots rather than live operational telemetry.
        </p>
        <h2>Intellectual Property &amp; Open Reuse</h2>
        <p>
          Website source code is released under the MIT License (Copyright © 2026 Maciej / mac9001). Natural Earth map
          geometries are in the public domain, and compiled airport measurements derive from public aviation records.
          You may link freely to any page or quote brief factual figures with attribution. Automated scraping that
          degrades hosting performance or misrepresents this reference site as an official aviation authority is not
          permitted.
        </p>
        <h2>Changes &amp; Limitation of Liability</h2>
        <p>
          We may revise these terms, dataset records, and calculators periodically. This website is provided “as is”
          without warranties of any kind, express or implied. Questions or correction notices may be sent via our{' '}
          <Link to="/contact/">Contact page</Link>, or review our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}
