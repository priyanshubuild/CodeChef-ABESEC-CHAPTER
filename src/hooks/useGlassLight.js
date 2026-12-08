import { useEffect } from 'react';

const SURFACE = '.glass-nav, .event-frame, .portrait-card, .achievement-feature, .showcase-jump, .button-link, .chapter-introduction, .editorial-band, .achievement-preview, .events-opening, .team-opening, .achievements-opening, .footer-stage, .site-footer';

export default function useGlassLight() {
  useEffect(() => {
    let frame = 0;
    let target = null;
    const field = document.getElementById('main-content');
    let x = 0;
    let y = 0;
    const update = () => {
      frame = 0;
      field?.style.setProperty('--grid-x', `${x}px`);
      field?.style.setProperty('--grid-y', `${y}px`);
      if (!target?.isConnected) return;
      const bounds = target.getBoundingClientRect();
      target.style.setProperty('--glass-x', `${x - bounds.left}px`);
      target.style.setProperty('--glass-y', `${y - bounds.top}px`);
    };
    const move = (event) => {
      target = event.target instanceof Element ? event.target.closest(SURFACE) : null;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
  }, []);
}
