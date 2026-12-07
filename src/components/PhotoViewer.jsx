import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MotionImage = motion.img;

export default function PhotoViewer({ images, initialIndex, title, onClose }) {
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
