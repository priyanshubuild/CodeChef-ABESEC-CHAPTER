import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { eventDetails } from '../data/eventDetails';
import { eventPosters } from '../data/chapter';

const MotionImage = motion.img;

function PhotoViewer({ images, initialIndex, title, onClose }) {
  const dialogRef = useRef(null);
  const closeTimer = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const [closing, setClosing] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { clearTimeout(closeTimer.current); dialog.close(); };
  }, []);

  const dismiss = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, reducedMotion ? 0 : 260);
  };
  const move = (step) => setIndex((current) => (current + step + images.length) % images.length);

  return <dialog ref={dialogRef} className={`photo-viewer ${closing ? 'is-closing' : ''}`} aria-label={`${title} image gallery`} onCancel={(event) => { event.preventDefault(); dismiss(); }} onClick={(event) => { if (event.target === dialogRef.current) dismiss(); }} onKeyDown={(event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
  }}>
    <div className="photo-viewer-shell">
      <div className="photo-viewer-top"><span>{title} <span className="photo-viewer-separator">/</span> {index === 0 ? 'Event poster' : 'From the event'}</span><button type="button" className="photo-viewer-close" onClick={dismiss} aria-label="Close image viewer">Close <span aria-hidden="true">×</span></button></div>
      <div className="photo-viewer-stage">
        {images.length > 1 && <button type="button" className="photo-viewer-step previous" onClick={() => move(-1)} aria-label="Previous image">←</button>}
        <AnimatePresence mode="wait" initial={false}><MotionImage key={images[index]} src={`/${images[index]}`} alt={index === 0 ? `${title} event poster` : `${title} event photo ${index}`} initial={reducedMotion ? false : { opacity: 0, scale: .96, filter: 'blur(9px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.025, filter: 'blur(8px)' }} transition={{ duration: reducedMotion ? 0 : .28, ease: [0.2, 0.7, 0.2, 1] }} /></AnimatePresence>
        {images.length > 1 && <button type="button" className="photo-viewer-step next" onClick={() => move(1)} aria-label="Next image">→</button>}
      </div>
      <div className="photo-viewer-bottom"><span>THE CHAPTER ARCHIVE</span><span>Use ← → to explore</span></div>
    </div>
  </dialog>;
}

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
    return () => {
      clearTimeout(closeTimer.current);
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const dismiss = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 280);
  };

  return <><dialog ref={dialogRef} className={`event-dialog ${closing ? 'is-closing' : ''}`} aria-labelledby="event-dialog-title" onCancel={(event) => { event.preventDefault(); dismiss(); }} onClick={(event) => { if (event.target === dialogRef.current) dismiss(); }}>
    <div className="event-dialog-inner">
      <button className="dialog-close" ref={closeRef} onClick={dismiss} aria-label={`Close ${title} details`}>Close <span aria-hidden="true">×</span></button>
      <button type="button" className="event-dialog-cover" style={{ '--poster-image': `url("/${eventPosters[path]}")` }} onClick={() => setPhotoIndex(0)} aria-label={`Open ${title} event poster`}><img src={`/${eventPosters[path]}`} alt={`${title} event poster`} /><span className="event-cover-hint" aria-hidden="true">View poster ↗</span></button>
      <div className="event-dialog-body">
        <div className="event-dialog-head"><span className="eyebrow">CHAPTER ARCHIVE / {detail.label}</span><h2 id="event-dialog-title">{title}</h2><p>{detail.description}</p><Link to={path} className="button-link" onClick={onClose}>Explore the full event ↗</Link></div>
        <div className="event-dialog-gallery"><div className="gallery-label"><span className="eyebrow">FROM THE EVENT</span><span>Tap a photo to explore ↗</span></div><div className="gallery-strip">{detail.photos.map((photo, index) => <button type="button" key={photo} className="gallery-photo" onClick={() => setPhotoIndex(index + 1)} aria-label={`Open ${title} event photo ${index + 1}`}><img src={`/${photo}`} alt="" loading={index < 2 ? 'eager' : 'lazy'} /></button>)}</div></div>
      </div>
    </div>
  </dialog>{photoIndex !== null && <PhotoViewer images={images} initialIndex={photoIndex} title={title} onClose={() => setPhotoIndex(null)} />}</>;
}

export default function EventShowcase({ events, featured = false }) {
  const [selected, setSelected] = useState(null);
  const trigger = useRef(null);
  const close = () => { setSelected(null); requestAnimationFrame(() => trigger.current?.focus()); };
  return <>
    <div className={featured ? 'featured-events' : 'archive-grid'}>{events.map(([title,path]) => <button type="button" data-reveal={!featured ? '' : undefined} className={`event-tile ${featured ? 'event-featured' : 'archive-card'}`} key={path} onClick={(event) => { trigger.current = event.currentTarget; setSelected([title,path]); }} aria-label={`View ${title} event details`}>
      <div className="event-frame"><div className="event-image" style={{ '--event-art': `url("/${eventPosters[path]}")` }}><img src={`/${eventPosters[path]}`} alt="" loading="lazy" /></div>{featured && <span className="event-frame-action" aria-hidden="true">VIEW DETAILS ↗</span>}</div>
      <div className="event-caption"><span>{eventDetails[path].label}</span><h3>{title}</h3><span className="event-arrow" aria-hidden="true">↗</span></div>
    </button>)}</div>
    {selected && <EventDialog event={selected} onClose={close} />}
  </>;
}
