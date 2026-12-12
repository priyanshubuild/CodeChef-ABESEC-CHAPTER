import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MotionDiv = motion.div;
const MotionImage = motion.img;

const slideVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 34 : -34, scale: .98 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -34 : 34, scale: .98 }),
};

export default function PhotoViewer({ images, initialIndex, title, hasPoster = true, onClose }) {
  const dialogRef = useRef(null);
  const closeTimer = useRef(null);
  const touchStart = useRef(null);
  const lastGestureAt = useRef(0);
  const draggedRef = useRef(false);
  const [[index, direction], setView] = useState([initialIndex, 0]);
  const [closing, setClosing] = useState(false);
  const reducedMotion = useReducedMotion();
  const canNavigate = images.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      clearTimeout(closeTimer.current);
      dialog.close();
    };
  }, []);

  useEffect(() => {
    if (!canNavigate) return;
    for (const offset of [-1, 1]) {
      const neighbor = images[(index + offset + images.length) % images.length];
      const img = new Image();
      img.decoding = 'async';
      img.src = `/${neighbor}`;
    }
  }, [index, images, canNavigate]);

  const dismiss = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, reducedMotion ? 0 : 200);
  };

  const move = (step) => {
    if (!canNavigate) return;
    setView(([current]) => [(current + step + images.length) % images.length, step]);
  };

  const swipeMove = (step) => {
    const now = performance.now();
    if (now - lastGestureAt.current < 180) return;
    lastGestureAt.current = now;
    move(step);
  };

  const jumpTo = (target) => {
    if (target === index) return;
    setView([target, target > index ? 1 : -1]);
  };

  const onTouchStartStage = (event) => {
    if (!canNavigate || event.touches.length !== 1 || event.target.closest?.('.photo-viewer-step')) return;
    const t = event.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEndStage = (event) => {
    if (!touchStart.current || !event.changedTouches.length) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      swipeMove(dx < 0 ? 1 : -1);
    }
  };

  const onClickBackdropOrStage = (event) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    const t = event.target;
    if (
      t === dialogRef.current ||
      t.classList?.contains('photo-viewer-stage') ||
      t.classList?.contains('photo-viewer-frame')
    ) {
      dismiss();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={`photo-viewer ${closing ? 'is-closing' : ''}`}
      data-lenis-prevent=""
      aria-label={`${title} image gallery`}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={onClickBackdropOrStage}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
      }}
    >
      <div className="photo-viewer-shell">
        <div className="photo-viewer-top">
          <div className="photo-viewer-meta">
            <span className="photo-viewer-title">{title}</span>
            <span className="photo-viewer-sub">
              {hasPoster && index === 0
                ? 'Event Poster'
                : `Moment ${hasPoster ? index : index + 1} of ${hasPoster ? images.length - 1 : images.length}`}
            </span>
          </div>
          <button type="button" className="photo-viewer-close" onClick={dismiss} aria-label="Close image viewer">
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div
          className={`photo-viewer-stage ${canNavigate ? 'is-swipeable' : ''}`}
          onTouchStart={onTouchStartStage}
          onTouchEnd={onTouchEndStage}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {canNavigate && (
            <button type="button" className="photo-viewer-step previous" onClick={() => move(-1)} aria-label="Previous image">←</button>
          )}
          <MotionDiv
            className="photo-viewer-frame"
            drag={canNavigate && !reducedMotion ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.32}
            onDragStart={() => { draggedRef.current = true; }}
            onDragEnd={(_, info) => {
              window.setTimeout(() => { draggedRef.current = false; }, 60);
              if (!canNavigate) return;
              if (info.offset.x <= -45 || info.velocity.x <= -320) swipeMove(1);
              else if (info.offset.x >= 45 || info.velocity.x >= 320) swipeMove(-1);
            }}
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <MotionImage
                key={`${images[index]}-${index}`}
                custom={direction}
                src={`/${images[index]}`}
                alt={hasPoster && index === 0 ? `${title} event poster` : `${title} event photo ${hasPoster ? index : index + 1}`}
                decoding="async"
                draggable={false}
                variants={reducedMotion ? undefined : slideVariants}
                initial={reducedMotion ? false : 'enter'}
                animate={reducedMotion ? { opacity: 1 } : 'center'}
                exit={reducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: reducedMotion ? 0 : .22, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
          </MotionDiv>
          {canNavigate && (
            <button type="button" className="photo-viewer-step next" onClick={() => move(1)} aria-label="Next image">→</button>
          )}
        </div>
        <div className="photo-viewer-bottom">
          <span className="photo-viewer-counter">
            {String(index + 1).padStart(2, '0')} <span className="photo-viewer-separator">/</span> {String(images.length).padStart(2, '0')}
          </span>
          {canNavigate && (
            <div className="photo-viewer-dots" role="tablist" aria-label="Select photo">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={hasPoster && i === 0 ? 'Event Poster' : `Photo ${hasPoster ? i : i + 1}`}
                  className={i === index ? 'active' : ''}
                  onClick={() => jumpTo(i)}
                />
              ))}
            </div>
          )}
          <span className="photo-viewer-hint">{canNavigate ? 'Swipe or ← →' : 'Esc to close'}</span>
        </div>
      </div>
    </dialog>
  );
}
