import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0e1a28" stroke="#0ea5e9" strokeWidth="1.5" />
              <circle cx="18" cy="18" r="11" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2.5 2.5" />
              <path
                d="M18 7.5L20 15.2L27.6 18.2V20.4L20 19L19.4 24.8L22.8 26.8V28.4L18 27.1L13.2 28.4V26.8L16.6 24.8L16 19L8.4 20.4V18.2L16 15.2L18 7.5Z"
                fill="#e2f1ff"
              />
              <circle cx="18" cy="18" r="1.6" fill="#f59e0b" />
            </svg>
            <span>Airport Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/airports/">Airports</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare &amp; Routes</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            World Airport Index &middot; Open-data global aviation atlas &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/airports/">Airports</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
