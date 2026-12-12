import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useLenis from '../hooks/useLenis';
import useReveal from '../hooks/useReveal';

const PhotoViewer = lazy(() => import('./PhotoViewer'));

export default function EventStoryPage({
  title,
  accent,
  eyebrow,
  tagline,
  poster,
  sections,
  gallery = [],
}) {
  useLenis();
  const page = useRef(null);
  useReveal(page);

  const triggerRef = useRef(null);
  const [photoIndex, setPhotoIndex] = useState(null);
  const allImages = [
    ...(poster ? [poster] : []),
    ...sections.map((section) => section.image),
    ...gallery,
  ].map((src) => src.replace(/^\//, ''));

  const openIndex = (index, event) => {
    triggerRef.current = event?.currentTarget ?? null;
    setPhotoIndex(index);
  };

  const openPhoto = (src, event) => {
    const clean = src.replace(/^\//, '');
    const found = allImages.indexOf(clean);
    openIndex(found >= 0 ? found : 0, event);
  };

  const closeViewer = () => {
    setPhotoIndex(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const posterOffset = poster ? 1 : 0;

  return (
    <main ref={page} className="site-page showcase-page event-detail-page">
      <div className="event-detail-shell">
        <div className="event-detail-bar">
          <Link to="/events" className="text-link">← All events</Link>
        </div>

        <header className="event-detail-hero">
          <div className="event-detail-hero-copy">
            <span className="eyebrow">{eyebrow}</span>
            <h1>
              {title}
              {accent && <> <em>{accent}</em></>}
            </h1>
            <p className="event-detail-tagline">{tagline}</p>
          </div>
          {poster && (
            <button
              type="button"
              className="event-detail-poster"
              onClick={(event) => openPhoto(poster, event)}
              aria-label={`Open ${title}${accent ? ` ${accent}` : ''} poster`}
            >
              <img src={poster} alt={`${title}${accent ? ` ${accent}` : ''} poster`} decoding="async" />
            </button>
          )}
        </header>

        <div className="event-story-list">
          {sections.map((section, index) => (
            <article
              data-reveal
              key={section.image}
              className={`event-story-row ${index % 2 === 1 ? 'is-reversed' : ''}`}
            >
              <button
                type="button"
                className="event-story-media"
                onClick={(event) => openIndex(posterOffset + index, event)}
                aria-label={`Open ${title} photo ${index + 1}`}
              >
                <img
                  src={section.image}
                  alt={section.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </button>
              <div className="event-story-copy">
                {section.heading && <h2>{section.heading}</h2>}
                {section.paragraphs.map((text, pIndex) => (
                  <p key={pIndex}>{text}</p>
                ))}
              </div>
            </article>
          ))}
        </div>

        {gallery.length > 0 && (
          <section className="event-detail-gallery" aria-label="More event photos">
            <div className="gallery-label">
              <span className="eyebrow">MORE FROM THE EVENT</span>
            </div>
            <div className="event-detail-grid">
              {gallery.map((src, index) => (
                <button
                  type="button"
                  key={src}
                  className="event-detail-thumb"
                  onClick={(event) => openIndex(posterOffset + sections.length + index, event)}
                  aria-label={`Open ${title} gallery photo ${index + 1}`}
                >
                  <img src={src} alt={`${title} event moment ${index + 1}`} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {photoIndex !== null && (
        <Suspense fallback={null}>
          <PhotoViewer
            images={allImages}
            initialIndex={photoIndex}
            title={accent ? `${title} ${accent}` : title}
            hasPoster={Boolean(poster)}
            onClose={closeViewer}
          />
        </Suspense>
      )}
    </main>
  );
}
