import { useEffect } from 'react';

export default function useCursorAura() {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse), (hover: none), (prefers-reduced-motion: reduce)').matches) return;

    const aura = document.getElementById('cursor-aura');
    if (!aura) return;

    let raf = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;

    const tick = () => {
      raf = 0;
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const settled = Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35;

      currentX = settled ? targetX : currentX + dx * 0.15;
      currentY = settled ? targetY : currentY + dy * 0.15;

      aura.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
      if (!visible) {
        visible = true;
        aura.style.opacity = '1';
      }
      if (!settled) {
        raf = requestAnimationFrame(tick);
      }
    };

    const move = (event) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const leave = () => {
      if (visible) {
        visible = false;
        aura.style.opacity = '0';
      }
    };

    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave, { passive: true });

    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);
}
