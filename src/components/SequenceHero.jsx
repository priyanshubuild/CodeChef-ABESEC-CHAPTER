import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ParticleMotto from './ParticleMotto';

const LAST = 317;
const POINTS = [[0, 0], [.08, 12], [.23, 80], [.34, 112], [.43, 142], [.69, 220], [.77, 265], [.82, 275], [.94, 317], [1, 317]];
const frameURL = (index) => `/macbook-sequence/laptop-${String(index).padStart(4, '0')}.webp`;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function frameAt(progress) {
  for (let i = 1; i < POINTS.length; i++) {
    if (progress <= POINTS[i][0]) {
      const [p0, f0] = POINTS[i - 1];
      const [p1, f1] = POINTS[i];
      return clamp(Math.round(f0 + (progress - p0) / (p1 - p0) * (f1 - f0)), 0, LAST);
    }
  }
  return LAST;
}
function introVisibility(progress, reduced) {
  if (reduced) return 1;
  const mobile = window.innerWidth <= 700;
  // Hold the wide motto while the lid is closed; fade as it rises into the type.
  const start = mobile ? .065 : .085;
  const end = mobile ? .17 : .19;
  const t = clamp((progress - start) / (end - start), 0, 1);
  return 1 - t * t * (3 - 2 * t);
}

export default function SequenceHero() {
  const section = useRef(null);
  const canvas = useRef(null);
  const poster = useRef(null);
  const cache = useRef(new Map());
  const pending = useRef(new Set());
  const current = useRef(0);
  const drawn = useRef(-1);
  const direction = useRef(1);
  const active = useRef(false);
  const alive = useRef(true);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [failed, setFailed] = useState(false);
  const introOpacity = introVisibility(progress, reduced);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    alive.current = true;
    const posterElement = poster.current;
    const memory = cache.current;
    const inFlight = pending.current;
    let raf = 0;
    let lastWidth = 0;
    let lastHeight = 0;

    const draw = (force = false) => {
      const element = canvas.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 1920 / Math.max(1, rect.width));
      const width = Math.max(1, Math.round(rect.width * ratio));
      const height = Math.max(1, Math.round(rect.height * ratio));
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
        force = true;
      }
      const available = [...memory.keys()].sort((a, b) => Math.abs(a - current.current) - Math.abs(b - current.current))[0];
      if (available === undefined || (!force && drawn.current === available && lastWidth === width && lastHeight === height)) return;
      const context = element.getContext('2d', { alpha: true });
      context.clearRect(0, 0, width, height);
      context.drawImage(memory.get(available), 0, 0, width, height);
      if (poster.current) poster.current.style.opacity = '0';
      drawn.current = available;
      lastWidth = width;
      lastHeight = height;
    };
    const trim = () => {
      if (memory.size <= 14) return;
      const keep = [...memory.keys()].sort((a, b) => Math.abs(a - current.current) - Math.abs(b - current.current)).slice(0, 12);
      for (const key of memory.keys()) if (!keep.includes(key) && key !== drawn.current) memory.delete(key);
    };
    const pump = () => {
      if (!active.current) return;
      const target = current.current;
      const order = [target];
      for (let d = 1; d <= 10; d++) {
        order.push(clamp(target + d * direction.current, 0, LAST));
        if (d <= 3) order.push(clamp(target - d * direction.current, 0, LAST));
      }
      for (const index of order) {
        if (inFlight.size >= 4) break;
        if (memory.has(index) || inFlight.has(index)) continue;
        inFlight.add(index);
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          inFlight.delete(index);
          if (!alive.current) return;
          memory.set(index, img);
          trim();
          draw();
          pump();
        };
        img.onerror = () => {
          inFlight.delete(index);
          if (alive.current && index === target && !memory.size) setFailed(true);
        };
        img.src = frameURL(index);
      }
    };
    const update = () => {
      raf = 0;
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextProgress = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight), 0, 1);
      const next = frameAt(nextProgress);
      direction.current = next >= current.current ? 1 : -1;
      current.current = next;
      setProgress((previous) => Math.abs(previous - nextProgress) > .003 ? nextProgress : previous);
      draw();
      pump();
    };
    const scroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => {
      active.current = entry.isIntersecting;
      if (active.current) { update(); pump(); }
    }, { rootMargin: '800px 0px' });
    observer.observe(section.current);
    const resize = new ResizeObserver(() => { draw(true); scroll(); });
    resize.observe(canvas.current);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    update();
    return () => {
      alive.current = false;
      active.current = false;
      observer.disconnect(); resize.disconnect();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      cancelAnimationFrame(raf);
      memory.clear();
      if (posterElement) posterElement.style.opacity = '1';
    };
  }, [reduced]);

  return (
    <section ref={section} className={`sequence-hero ${reduced ? 'sequence-reduced' : ''}`} aria-label="CodeChef ABESEC introduction">
      <div className="sequence-stage">
        <div className="sequence-intro" style={{ opacity: introOpacity, transform: `translate3d(0, ${-18 * (1 - introOpacity)}px, 0)`, pointerEvents: introOpacity < .05 ? 'none' : undefined }} inert={introOpacity < .02}>
          <ParticleMotto reduced={reduced} />
          <p className="sequence-tagline-subtitle">Code <span aria-hidden="true">·</span> Collab <span aria-hidden="true">·</span> Conquer</p>
          <Link className="text-link" to="/events">Explore events <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="sequence-image" aria-hidden="true">
          <img ref={poster} src={reduced ? frameURL(210) : frameURL(0)} alt="" fetchPriority="high" width="1920" height="1080" />
          {!reduced && !failed && <canvas ref={canvas} width="1920" height="1080" />}
        </div>
        {!reduced && <a className="sequence-skip" href="#chapter">Skip animation ↘</a>}
      </div>
    </section>
  );
}
