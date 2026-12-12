import { useLayoutEffect, useRef, useState } from 'react';

const PADDING = 84;
const IVORY = '#ffffff';
const COPPER = '#ff7838';

function makeDot(color, highlight = false) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const ink = sprite.getContext('2d');

  // Clean soft-edged squircle dot without harsh outer stroke so small mobile type stays crisp.
  ink.fillStyle = highlight ? (color === COPPER ? '#ffb480' : '#ffffff') : color;
  ink.beginPath();
  ink.roundRect(1, 1, 30, 30, 12);
  ink.fill();

  const sheen = ink.createRadialGradient(10, 9, 1, 16, 16, 18);
  sheen.addColorStop(0, highlight ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.45)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,.06)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ink.fillStyle = sheen;
  ink.beginPath();
  ink.roundRect(1, 1, 30, 30, 12);
  ink.fill();

  return sprite;
}

export default function ParticleMotto({ reduced }) {
  const heading = useRef(null);
  const canvas = useRef(null);
  const particles = useRef([]);
  const frame = useRef(0);
  const playing = useRef(false);
  const pointer = useRef(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    if (reduced) return;
    const title = heading.current;
    const surface = canvas.current;
    const ctx = surface.getContext('2d', { alpha: true });
    if (!ctx) return;

    let disposed = false;
    let mobile = window.matchMedia('(max-width: 700px)').matches;
    let spacing = mobile ? 2.65 : 3.05;
    let dotSize = mobile ? 2.28 : 2.72;
    let ratio = 1;
    let cachedBox = title.getBoundingClientRect();
    let lastGeometry = '';
    let lastScatter = 0;
    let lastImpulse = 0;
    let lastTick = 0;
    let settling = 0;
    let inViewport = true;
    let visible = document.visibilityState === 'visible';

    const sprites = {
      [IVORY]: makeDot(IVORY),
      [COPPER]: makeDot(COPPER),
      pearl: makeDot(IVORY, true),
      ember: makeDot(COPPER, true),
    };

    const paint = (isSettled = false) => {
      ctx.clearRect(0, 0, surface.width, surface.height);
      const size = Math.max(1, ratio * dotSize);
      const pad = PADDING;
      const list = particles.current;

      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        let spriteKey = dot.sprite;
        if (!isSettled) {
          const speed = Math.abs(dot.vx) + Math.abs(dot.vy);
          if (speed > 1.35) spriteKey = dot.glintSprite;
        }
        const px = (dot.x + pad) * ratio;
        const py = (dot.y + pad) * ratio;
        ctx.drawImage(sprites[spriteKey], px, py, size, size);
      }
    };

    const draw = (now = performance.now()) => {
      frame.current = 0;
      if (disposed || !playing.current || !visible) return;

      const dt = lastTick ? Math.min(0.04, Math.max(0.004, (now - lastTick) / 1000)) : 1 / 60;
      lastTick = now;

      // Frame-rate-independent damped spring (feels identical on 60Hz & 120Hz displays).
      const spring = 38 * dt;
      const damp = Math.exp(-5.6 * dt);
      const stepScale = dt * 60;

      let movement = 0;
      let moving = 0;
      const list = particles.current;

      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        const pullX = (dot.homeX - dot.x) * spring * dot.springScale;
        const pullY = (dot.homeY - dot.y) * spring * dot.springScale;
        dot.vx = Math.max(-14, Math.min(14, (dot.vx + pullX) * damp));
        dot.vy = Math.max(-14, Math.min(14, (dot.vy + pullY) * damp));
        dot.x += dot.vx * stepScale;
        dot.y += dot.vy * stepScale;

        const energy = Math.abs(dot.vx) + Math.abs(dot.vy) + (Math.abs(dot.homeX - dot.x) + Math.abs(dot.homeY - dot.y)) * 0.22;
        if (energy > 0.035) {
          moving++;
          movement += energy;
        }
      }

      paint(false);

      if (now - lastImpulse > 950 && movement / Math.max(1, moving) < 0.06) settling++;
      else settling = 0;

      if (settling > 14 || moving === 0) {
        playing.current = false;
        lastTick = 0;
        setActive(false);
        for (let i = 0; i < list.length; i++) {
          const dot = list[i];
          dot.x = dot.homeX;
          dot.y = dot.homeY;
          dot.vx = 0;
          dot.vy = 0;
        }
        paint(true);
        return;
      }

      frame.current = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!particles.current.length) return;
      settling = 0;
      lastImpulse = performance.now();
      if (!playing.current) {
        playing.current = true;
        lastTick = 0;
        setActive(true);
      }
      if (!frame.current && visible) {
        frame.current = requestAnimationFrame(draw);
      }
    };

    const rebuild = () => {
      if (disposed) return;
      mobile = window.matchMedia('(max-width: 700px)').matches;
      spacing = mobile ? 2.65 : 3.05;
      dotSize = mobile ? 2.28 : 2.72;

      const box = title.getBoundingClientRect();
      cachedBox = box;
      const nextRatio = Math.min(devicePixelRatio || 1, mobile ? 2.5 : 2);
      const geometry = `${Math.round(box.width)}:${Math.round(box.height)}:${nextRatio}:${spacing}`;
      if (geometry === lastGeometry && particles.current.length) return;
      lastGeometry = geometry;
      ratio = nextRatio;

      surface.width = Math.round((box.width + PADDING * 2) * ratio);
      surface.height = Math.round((box.height + PADDING * 2) * ratio);

      // Oversample mask at 2x on mobile so thin italic serif strokes stay sharp and complete.
      const maskScale = mobile ? 2 : 1;
      const mask = document.createElement('canvas');
      mask.width = Math.max(1, Math.ceil(box.width * maskScale));
      mask.height = Math.max(1, Math.ceil(box.height * maskScale));
      const pen = mask.getContext('2d', { willReadFrequently: true });
      pen.scale(maskScale, maskScale);
      pen.textBaseline = 'alphabetic';

      for (const line of title.querySelectorAll('.motto-line')) {
        const rect = line.getBoundingClientRect();
        const style = getComputedStyle(line);
        pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        if ('letterSpacing' in pen) pen.letterSpacing = style.letterSpacing;
        const metrics = pen.measureText(line.textContent);
        const ink = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
        pen.fillStyle = style.color;
        pen.fillText(
          line.textContent,
          rect.left - box.left,
          rect.top - box.top + (rect.height - ink) / 2 + metrics.actualBoundingBoxAscent
        );
      }

      const { data, width, height } = pen.getImageData(0, 0, mask.width, mask.height);
      const next = [];
      const alphaThreshold = mobile ? 84 : 96;

      for (let y = 0; y < box.height; y += spacing) {
        const my = Math.min(height - 1, Math.floor((y + dotSize * 0.45) * maskScale));
        for (let x = 0; x < box.width; x += spacing) {
          const mx = Math.min(width - 1, Math.floor((x + dotSize * 0.45) * maskScale));
          const px = (my * width + mx) * 4;
          if (data[px + 3] < alphaThreshold) continue;

          const copper = data[px] > data[px + 1] * 1.15;
          const glint = Math.sin(x * 1.57 + y * 2.41) > 0.985;
          const hashX = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
          const hashY = Math.sin(x * 269.5 + y * 183.3) * 21431.9847;
          const baseSprite = copper ? COPPER : IVORY;
          const glintSprite = copper ? 'ember' : 'pearl';

          next.push({
            x,
            y,
            homeX: x,
            homeY: y,
            vx: 0,
            vy: 0,
            scatterX: (hashX - Math.floor(hashX)) * 2 - 1,
            scatterY: (hashY - Math.floor(hashY)) * 2 - 1,
            weight: 0.72 + (hashX - Math.floor(hashX)) * 0.68,
            springScale: 0.85 + (hashY - Math.floor(hashY)) * 0.32,
            sprite: glint ? glintSprite : baseSprite,
            glintSprite,
          });
        }
      }

      particles.current = next;
      if (playing.current) {
        playing.current = false;
        lastTick = 0;
        setActive(false);
      }
      paint(true);
      if (next.length) setReady(true);
    };

    const refreshBox = () => {
      cachedBox = title.getBoundingClientRect();
    };

    const position = (event) => {
      pointer.current = { x: event.clientX - cachedBox.left, y: event.clientY - cachedBox.top };
    };

    const scatter = (amount, center = pointer.current, swirl = 0.35, radiusOverride = 0) => {
      const list = particles.current;
      if (!list.length || !center) return;
      const radius = radiusOverride || (mobile ? Math.min(126, Math.max(92, cachedBox.width * 0.32)) : Math.min(118, Math.max(76, cachedBox.width * 0.13)));
      const radiusSq = radius * radius;
      let touched = false;

      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        const dx = dot.homeX - center.x;
        const dy = dot.homeY - center.y;
        const distSq = dx * dx + dy * dy;
        if (distSq >= radiusSq) continue;

        const distance = Math.sqrt(distSq);
        const falloff = 1 - distance / radius;
        const influence = falloff * falloff;
        const push = (amount * influence) / dot.weight;
        const inv = 1 / Math.max(distance, 10);
        const nx = dx * inv;
        const ny = dy * inv;

        // Combine radial burst + subtle vortex curl + organic micro-dispersion.
        dot.vx += (nx * 4.6 - ny * swirl * 3.1 + dot.scatterX * 1.9) * push;
        dot.vy += (ny * 4.6 + nx * swirl * 3.1 + dot.scatterY * 1.9 - 0.3) * push;
        touched = true;
      }

      if (touched) start();
    };

    const wheel = (event) => {
      refreshBox();
      position(event);
      scatter(Math.min(0.95, 0.25 + Math.abs(event.deltaY) / 140), pointer.current, event.deltaY > 0 ? 0.35 : -0.35);
    };

    const leave = () => { pointer.current = null; };

    const enter = (event) => {
      if (event.pointerType === 'touch') return;
      refreshBox();
      position(event);
      scatter(0.62, pointer.current, 0.4);
    };

    const hover = (event) => {
      if (event.pointerType === 'touch') return;
      const previous = pointer.current;
      position(event);
      if (!previous) return;
      const dx = pointer.current.x - previous.x;
      const dy = pointer.current.y - previous.y;
      const travel = Math.hypot(dx, dy);
      const now = performance.now();
      if (travel > 2.5 && now - lastScatter > 22) {
        const dirSwirl = dx >= 0 ? 0.42 : -0.42;
        scatter(Math.min(1.25, 0.38 + travel / 22), pointer.current, dirSwirl);
        lastScatter = now;
      }
    };

    const touchStart = (event) => {
      if (!event.touches.length) return;
      refreshBox();
      position(event.touches[0]);
      // Playful satisfying tap ripple on mobile phones.
      scatter(1.18, pointer.current, 0.55, Math.min(138, Math.max(102, cachedBox.width * 0.35)));
    };

    const touchMove = (event) => {
      if (!event.touches.length) return;
      const previous = pointer.current;
      position(event.touches[0]);
      if (!previous) return;
      const dx = pointer.current.x - previous.x;
      const dy = pointer.current.y - previous.y;
      const distance = Math.hypot(dx, dy);
      const now = performance.now();
      if (distance > 3 && now - lastScatter > 28) {
        scatter(Math.min(1.05, 0.4 + distance / 28), pointer.current, dx >= 0 ? 0.45 : -0.45);
        lastScatter = now;
      }
    };

    const key = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        refreshBox();
        scatter(1.15, { x: cachedBox.width / 2, y: cachedBox.height / 2 }, 0.5, Math.max(140, cachedBox.width * 0.35));
      }
    };

    rebuild();
    const resize = new ResizeObserver(rebuild);
    resize.observe(title);

    const resumeIfVisible = () => {
      visible = inViewport && document.visibilityState === 'visible';
      if (visible && playing.current && !frame.current) {
        lastTick = 0;
        frame.current = requestAnimationFrame(draw);
      }
      if (!visible) {
        if (frame.current) {
          cancelAnimationFrame(frame.current);
          frame.current = 0;
        }
        // Reset cleanly if scrolled out of view mid-scatter so returning is razor crisp.
        if (playing.current && !inViewport) {
          playing.current = false;
          lastTick = 0;
          setActive(false);
          for (const dot of particles.current) {
            dot.x = dot.homeX;
            dot.y = dot.homeY;
            dot.vx = 0;
            dot.vy = 0;
          }
          paint(true);
        }
      }
    };

    const visibility = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      resumeIfVisible();
    });
    visibility.observe(title);

    window.addEventListener('scroll', refreshBox, { passive: true });
    document.addEventListener('visibilitychange', resumeIfVisible);
    title.addEventListener('pointerenter', enter);
    title.addEventListener('pointermove', hover);
    title.addEventListener('pointerleave', leave);
    title.addEventListener('wheel', wheel, { passive: true });
    title.addEventListener('touchstart', touchStart, { passive: true });
    title.addEventListener('touchmove', touchMove, { passive: true });
    title.addEventListener('touchend', leave);
    title.addEventListener('touchcancel', leave);
    title.addEventListener('keydown', key);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame.current);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', refreshBox);
      document.removeEventListener('visibilitychange', resumeIfVisible);
      title.removeEventListener('pointerenter', enter);
      title.removeEventListener('pointermove', hover);
      title.removeEventListener('pointerleave', leave);
      title.removeEventListener('wheel', wheel);
      title.removeEventListener('touchstart', touchStart);
      title.removeEventListener('touchmove', touchMove);
      title.removeEventListener('touchend', leave);
      title.removeEventListener('touchcancel', leave);
      title.removeEventListener('keydown', key);
    };
  }, [reduced]);

  return (
    <h1
      ref={heading}
      className={`sequence-tagline ${ready && !reduced ? 'motto-ready' : ''} ${active && ready && !reduced ? 'motto-scattered' : ''}`}
      tabIndex={reduced || !ready ? undefined : 0}
      aria-label="Coding Together, Growing Together."
      aria-keyshortcuts="Enter Space"
    >
      <span className="motto-line">Coding</span>
      <span className="motto-line sequence-tagline-accent">Together,</span>
      <span className="motto-line">Growing</span>
      <span className="motto-line sequence-tagline-accent">Together.</span>
      <canvas className="motto-particles" ref={canvas} aria-hidden="true" />
    </h1>
  );
}
