import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventDetails } from '../data/eventDetails';
import { eventPosters } from '../data/chapter';

const PhotoViewer = lazy(() => import('./PhotoViewer'));

function EventDialog({ event, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const closeTimer = useRef(null);
  const [closing, setClosing] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(null);
  const [title, path] = event;
  const detail = eventDetails[path];
  const images = [eventPosters[path], ...detail.photos];

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    // Pre-warm the first few gallery images gently so opening the viewer is instant.
    for (const photo of detail.photos.slice(0, 3)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/${photo}`;
    }

    return () => {
      clearTimeout(closeTimer.current);
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [detail.photos]);

  const dismiss = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 200);
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        className={`event-dialog ${closing ? 'is-closing' : ''}`}
        data-lenis-prevent=""
        aria-labelledby="event-dialog-title"
        onCancel={(event) => { event.preventDefault(); dismiss(); }}
        onClick={(event) => { if (event.target === dialogRef.current) dismiss(); }}
      >
        <div className="event-dialog-inner">
          <button className="dialog-close" ref={closeRef} onClick={dismiss} aria-label={`Close ${title} details`}>
            Close <span aria-hidden="true">×</span>
          </button>
          <button
            type="button"
            className="event-dialog-cover"
            onClick={() => setPhotoIndex(0)}
            aria-label={`Open ${title} event poster`}
          >
            <img src={`/${eventPosters[path]}`} alt={`${title} event poster`} decoding="async" />
          </button>
          <div className="event-dialog-body">
            <div className="event-dialog-head">
              <span className="eyebrow">CHAPTER ARCHIVE / {detail.label}</span>
              <h2 id="event-dialog-title">{title}</h2>
              <p>{detail.description}</p>
              <Link to={path} className="button-link" onClick={onClose}>Explore the full event ↗</Link>
            </div>
            <div className="event-dialog-gallery">
              <div className="gallery-label">
                <span className="eyebrow">FROM THE EVENT</span>
                <span>Tap a photo to explore ↗</span>
              </div>
              <div className="gallery-strip">
                {detail.photos.map((photo, index) => (
                  <button
                    type="button"
                    key={photo}
                    className="gallery-photo"
                    onClick={() => setPhotoIndex(index + 1)}
                    aria-label={`Open ${title} event photo ${index + 1}`}
                  >
                    <img src={`/${photo}`} alt="" loading="eager" decoding="async" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </dialog>
      {photoIndex !== null && (
        <Suspense fallback={null}>
          <PhotoViewer images={images} initialIndex={photoIndex} title={title} onClose={() => setPhotoIndex(null)} />
        </Suspense>
      )}
    </>
  );
}

export default function EventShowcase({ events, featured = false }) {
  const [selected, setSelected] = useState(null);
  const trigger = useRef(null);
  const close = () => {
    setSelected(null);
    requestAnimationFrame(() => trigger.current?.focus());
  };
  return (
    <>
      <div className={featured ? 'featured-events' : 'archive-grid'}>
        {events.map(([title, path]) => (
          <button
            type="button"
            data-reveal={!featured ? '' : undefined}
            className={`event-tile ${featured ? 'event-featured' : 'archive-card'}`}
            key={path}
            onClick={(event) => { trigger.current = event.currentTarget; setSelected([title, path]); }}
            aria-label={`View ${title} event details`}
          >
            <div className="event-frame">
              <div className="event-image">
                <img src={`/${eventPosters[path]}`} alt="" loading="lazy" decoding="async" />
              </div>
              {featured && <span className="event-frame-action" aria-hidden="true">VIEW DETAILS ↗</span>}
            </div>
            <div className="event-caption">
              <span>{eventDetails[path].label}</span>
              <h3>{title}</h3>
              <span className="event-arrow" aria-hidden="true">↗</span>
            </div>
          </button>
        ))}
      </div>
      {selected && <EventDialog event={selected} onClose={close} />}
    </>
  );
}
