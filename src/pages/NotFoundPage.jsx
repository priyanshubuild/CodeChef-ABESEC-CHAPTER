import { Link } from 'react-router-dom';
import useLenis from '../hooks/useLenis';

export default function NotFoundPage() {
  useLenis();

  return (
    <main className="site-page showcase-page not-found-page">
      <section className="not-found-shell" aria-labelledby="not-found-title">
        <div className="not-found-card">
          <span className="eyebrow">404 · PAGE NOT FOUND</span>
          <h1 id="not-found-title">
            Nothing lives <em>at this route.</em>
          </h1>
          <p>
            The page may have moved or the link might be mistyped. Head back home or browse the chapter archive.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="button-link">Back to home ↗</Link>
            <Link to="/events" className="text-link">Explore events ↗</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
