import { useLayoutEffect, useRef, useState } from 'react';

const PADDING = 84;
const STEP = 3.1;
const DOT_SIZE = 3.02;
const IVORY = '#ffffff';
const COPPER = '#ff7838';

function makeDot(color, highlight = false) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const ink = sprite.getContext('2d');
  ink.fillStyle = highlight ? '#fff0cf' : color;
  ink.beginPath();
  ink.roundRect(0, 0, 32, 32, 10);
  ink.fill();
  // A tiny specular edge, baked once so the animation does no per-dot blur work.
  const sheen = ink.createLinearGradient(0, 0, 29, 32);
  sheen.addColorStop(0, 'rgba(255,255,255,.7)');
  sheen.addColorStop(.28, 'rgba(255,255,255,.1)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ink.fillStyle = sheen;
  ink.beginPath();
  ink.roundRect(0, 0, 32, 32, 10);
  ink.fill();
  ink.strokeStyle = 'rgba(255,255,255,.48)';
  ink.lineWidth = 2;
  ink.beginPath();
  ink.moveTo(7, 8);
  ink.quadraticCurveTo(15, 3, 24, 7);
  ink.stroke();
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
    let settling = 0;
    let ratio = 1;
    let cachedBox = title.getBoundingClientRect();
    let lastGeometry = '';
    let lastScatter = 0;
    let lastImpulse = 0;
    let lastTick = 0;
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    const spacing = mobile ? 3.2 : STEP;
    const dotSize = mobile ? 3.08 : DOT_SIZE;
    let inViewport = true;
    let visible = document.visibilityState === 'visible';
    const sprites = {
      [IVORY]: makeDot(IVORY), [COPPER]: makeDot(COPPER),
      pearl: makeDot(IVORY, true), ember: makeDot(COPPER, true),
    };

    const paint = () => {
      ctx.clearRect(0, 0, surface.width, surface.height);
      const size = Math.max(1, ratio * dotSize);
      const list = particles.current;
      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        ctx.drawImage(sprites[dot.sprite], (dot.x + PADDING) * ratio, (dot.y + PADDING) * ratio, size, size);
      }
    };

    const draw = (now = performance.now()) => {
      frame.current = 0;
      if (disposed || !playing.current || !visible) return;
      const ticks = lastTick ? Math.min(2.2, Math.max(0.25, ((now - lastTick) / 1000) * 60)) : 1;
      lastTick = now;
      const spring = 0.019 * ticks;
      const damp = ticks === 1 ? 0.91 : Math.pow(0.91, ticks);

      let movement = 0;
      let moving = 0;
      const list = particles.current;
      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        // A lightly damped spring holds the local scatter in motion before settling.
        dot.vx = Math.max(-8, Math.min(8, (dot.vx + (dot.homeX - dot.x) * spring) * damp));
        dot.vy = Math.max(-8, Math.min(8, (dot.vy + (dot.homeY - dot.y) * spring) * damp));
        dot.x += dot.vx * ticks;
        dot.y += dot.vy * ticks;
        const energy = Math.abs(dot.vx) + Math.abs(dot.vy) + (Math.abs(dot.homeX - dot.x) + Math.abs(dot.homeY - dot.y)) * .12;
        if (energy > .04) { moving++; movement += energy; }
      }
      paint();
      if (now - lastImpulse > 1250 && movement / Math.max(1, moving) < .075) settling++;
      else settling = 0;
      if (settling > 18) {
        playing.current = false;
        lastTick = 0;
        setActive(false);
        for (let i = 0; i < list.length; i++) {
          const dot = list[i];
          dot.x = dot.homeX; dot.y = dot.homeY; dot.vx = 0; dot.vy = 0;
        }
        paint();
        return;
      }
      frame.current = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!particles.current.length) return;
      settling = 0;
      lastImpulse = performance.now();
      playing.current = true;
      setActive(true);
      if (!frame.current) {
        lastTick = 0;
        frame.current = requestAnimationFrame(draw);
      }
    };

    const rebuild = () => {
      if (disposed) return;
      const box = title.getBoundingClientRect();
      cachedBox = box;
      // Keep crisp jewel dot edges on high-density phone screens while staying identical on desktop.
      const nextRatio = Math.min(devicePixelRatio || 1, mobile ? 2.5 : 2);
      const geometry = `${box.width}:${box.height}:${nextRatio}`;
      if (geometry === lastGeometry && particles.current.length) return;
      lastGeometry = geometry;
      ratio = nextRatio;
      surface.width = Math.round((box.width + PADDING * 2) * ratio);
      surface.height = Math.round((box.height + PADDING * 2) * ratio);
      const maskScale = mobile ? 2 : 1;
      const mask = document.createElement('canvas');
      mask.width = Math.max(1, Math.ceil(box.width * maskScale));
      mask.height = Math.max(1, Math.ceil(box.height * maskScale));
      const pen = mask.getContext('2d', { willReadFrequently: true });
      if (maskScale !== 1) pen.scale(maskScale, maskScale);
      pen.textBaseline = 'alphabetic';
      for (const line of title.querySelectorAll('.motto-line')) {
        const rect = line.getBoundingClientRect();
        const style = getComputedStyle(line);
        pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        if ('letterSpacing' in pen) pen.letterSpacing = style.letterSpacing;
        const metrics = pen.measureText(line.textContent);
        const ink = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
        pen.fillStyle = style.color;
        pen.fillText(line.textContent, rect.left - box.left, rect.top - box.top + (rect.height - ink) / 2 + metrics.actualBoundingBoxAscent);
      }
      const { data, width, height } = pen.getImageData(0, 0, mask.width, mask.height);
      const alphaThreshold = mobile ? 92 : 110;
      const next = [];
      for (let y = 0; y < box.height; y += spacing) {
        const my = Math.min(height - 1, Math.floor(y * maskScale));
        for (let x = 0; x < box.width; x += spacing) {
          const mx = Math.min(width - 1, Math.floor(x * maskScale));
          const px = (my * width + mx) * 4;
          const coverage = data[px + 3];
          if (coverage < alphaThreshold) continue;
          const copper = data[px] > data[px + 1] * 1.15;
          const glint = Math.sin(x * 1.57 + y * 2.41) > .989;
          const hashX = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
          const hashY = Math.sin(x * 269.5 + y * 183.3) * 21431.9847;
          next.push({ x, y, homeX: x, homeY: y, vx: 0, vy: 0,
            scatterX: (hashX - Math.floor(hashX)) * 2 - 1,
            scatterY: (hashY - Math.floor(hashY)) * 2 - 1,
            weight: .7 + (hashX - Math.floor(hashX)) * .75,
            sprite: glint ? (copper ? 'ember' : 'pearl') : (copper ? COPPER : IVORY) });
        }
      }
      particles.current = next;
      if (playing.current) { playing.current = false; lastTick = 0; setActive(false); }
      paint();
      if (next.length) setReady(true);
    };

    const refreshBox = () => { cachedBox = title.getBoundingClientRect(); };
    const position = (event) => {
      pointer.current = { x: event.clientX - cachedBox.left, y: event.clientY - cachedBox.top };
    };
    const scatter = (amount, center = pointer.current) => {
      const list = particles.current;
      if (!list.length || !center) return;
      const radius = mobile
        ? Math.min(115, Math.max(88, cachedBox.width * .28))
        : Math.min(102, Math.max(68, cachedBox.width * .105));
      const radiusSq = radius * radius;
      let touched = false;
      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        const dx = dot.homeX - center.x;
        const dy = dot.homeY - center.y;
        const distSq = dx * dx + dy * dy;
        if (distSq >= radiusSq) continue;
        const distance = Math.sqrt(distSq);
        const influence = (1 - distance / radius) ** 2;
        const push = amount * influence / dot.weight;
        const inv = 1 / Math.max(distance, 12);
        dot.vx += (dx * inv * 4 + dot.scatterX * 2.3) * push;
        dot.vy += (dy * inv * 4 + dot.scatterY * 2.3 - .35) * push;
        touched = true;
      }
      if (touched) start();
    };
    const wheel = (event) => {
      refreshBox();
      position(event);
      scatter(Math.min(.85, Math.abs(event.deltaY) / 150));
    };
    const leave = () => { pointer.current = null; };
    const enter = (event) => {
      if (event.pointerType === 'touch') return;
      refreshBox();
      position(event);
    };
    const hover = (event) => {
      if (event.pointerType === 'touch') return;
      const previous = pointer.current;
      position(event);
      if (!previous) return;
      const travel = Math.hypot(pointer.current.x - previous.x, pointer.current.y - previous.y);
      const now = performance.now();
      if (travel > 3 && now - lastScatter > 30) {
        scatter(Math.min(1.1, .35 + travel / 24));
        lastScatter = now;
      }
    };
    const touchStart = (event) => {
      if (!event.touches.length) return;
      refreshBox();
      position(event.touches[0]);
      scatter(.92);
    };
    const touchMove = (event) => {
      if (!event.touches.length) return;
      const previous = pointer.current;
      position(event.touches[0]);
      if (!previous) return;
      const distance = Math.hypot(pointer.current.x - previous.x, pointer.current.y - previous.y);
      const now = performance.now();
      if (distance > 4 && now - lastScatter > 36) {
        scatter(Math.min(.9, .32 + distance / 32));
        lastScatter = now;
      }
    };
    const key = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        refreshBox();
        scatter(.85, { x: cachedBox.width / 2, y: cachedBox.height / 2 });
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
      if (!visible && frame.current) {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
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

  return <h1 ref={heading} className={`sequence-tagline ${ready && !reduced ? 'motto-ready' : ''} ${active && ready && !reduced ? 'motto-scattered' : ''}`}
    tabIndex={reduced || !ready ? undefined : 0} aria-label="Coding Together, Growing Together." aria-keyshortcuts="Enter Space">
    <span className="motto-line">Coding</span><span className="motto-line sequence-tagline-accent">Together,</span>
    <span className="motto-line">Growing</span><span className="motto-line sequence-tagline-accent">Together.</span>
    <canvas className="motto-particles" ref={canvas} aria-hidden="true" />
  </h1>;
}
