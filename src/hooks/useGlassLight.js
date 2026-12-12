import { useEffect } from 'react';

const SURFACE = '.glass-nav, .event-frame, .portrait-card, .achievement-feature, .chapter-introduction, .editorial-band, .achievement-preview, .events-opening, .team-opening, .achievements-opening, .site-footer';

export default function useGlassLight() {
  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse), (hover: none), (prefers-reduced-motion: reduce)').matches;
    if (coarse) return;

    const aura = document.getElementById('cursor-aura');
    let raf = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;

    let activeSurface = null;
    let cachedBounds = null;
    let lastSurfaceX = NaN;
    let lastSurfaceY = NaN;

    const invalidateBounds = () => {
      cachedBounds = activeSurface?.isConnected ? activeSurface.getBoundingClientRect() : null;
    };

    const tick = () => {
      raf = 0;
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const settled = Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35;

      currentX = settled ? targetX : currentX + dx * 0.18;
      currentY = settled ? targetY : currentY + dy * 0.18;

      if (aura) {
        aura.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
        if (!visible) {
          visible = true;
          aura.style.opacity = '1';
        }
      }

      if (activeSurface?.isConnected && cachedBounds) {
        const localX = Math.round(currentX - cachedBounds.left);
        const localY = Math.round(currentY - cachedBounds.top);
        if (localX !== lastSurfaceX || localY !== lastSurfaceY) {
          lastSurfaceX = localX;
          lastSurfaceY = localY;
          activeSurface.style.setProperty('--glass-x', `${localX}px`);
          activeSurface.style.setProperty('--glass-y', `${localY}px`);
        }
      }

      if (!settled) {
        raf = requestAnimationFrame(tick);
      }
    };

    const move = (event) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;

      const nextSurface = event.target instanceof Element ? event.target.closest(SURFACE) : null;
      if (nextSurface !== activeSurface) {
        activeSurface = nextSurface;
        lastSurfaceX = NaN;
        lastSurfaceY = NaN;
        invalidateBounds();
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const leave = () => {
      activeSurface = null;
      cachedBounds = null;
      if (aura && visible) {
        visible = false;
        aura.style.opacity = '0';
      }
    };

    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave, { passive: true });
    window.addEventListener('scroll', invalidateBounds, { passive: true });
    window.addEventListener('resize', invalidateBounds, { passive: true });

    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', invalidateBounds);
      window.removeEventListener('resize', invalidateBounds);
      cancelAnimationFrame(raf);
    };
  }, []);
}
