import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ParticleMotto from './ParticleMotto';

const LAST = 317;
const POINTS = [[0, 0], [.08, 12], [.23, 80], [.34, 112], [.43, 142], [.69, 220], [.77, 265], [.82, 275], [.97, 317], [1, 317]];
const frameURL = (index) => `/macbook-sequence/laptop-${String(index).padStart(4, '0')}.webp`;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function frameAt(progress) {
  for (let i = 1; i < POINTS.length; i++) {
    if (progress <= POINTS[i][0]) {
      const [p0, f0] = POINTS[i - 1];
      const [p1, f1] = POINTS[i];
      // Keep the fractional frame so the closing 20 images have smooth in-between poses.
      return clamp(f0 + (progress - p0) / (p1 - p0) * (f1 - f0), 0, LAST);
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
  const intro = useRef(null);
  const artwork = useRef(null);
  const cache = useRef(new Map());
  const pending = useRef(new Map());
  const unavailable = useRef(new Set());
  const current = useRef(0);
  const drawn = useRef(-1);
  const direction = useRef(1);
  const active = useRef(false);
  const alive = useRef(true);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [failed, setFailed] = useState(false);
  // The closed source frame sits to the right within its transparent 16:9 canvas.
  // Ease that correction out as the lid opens and the later frames become centered.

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
    const missing = unavailable.current;
    const retries = new Map();
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    const cacheLimit = mobile ? 7 : 14;
    const concurrency = mobile ? 2 : 4;
    let raf = 0;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastProgress = -1;
    let pageVisible = document.visibilityState === 'visible';

    const draw = (force = false) => {
      const element = canvas.current;
      if (!element) return;
      const first = Math.floor(current.current);
      const second = Math.min(LAST, first + 1);
      const blending = current.current >= 297 && memory.has(first) && memory.has(second);
      const available = blending ? first : [...memory.keys()].sort((a, b) => Math.abs(a - current.current) - Math.abs(b - current.current))[0];
      // Keep the poster in place until the identical opening frame can be drawn.
      if (current.current === 0 && !memory.has(0)) return;
      if (available === undefined) return;
      const frameKey = blending ? current.current : available;
      // ResizeObserver forces the only redraw needed when the canvas dimensions change.
      if (!force && drawn.current === frameKey && lastWidth && lastHeight) return;
      const rect = element.getBoundingClientRect();
      // Render at the screen's native pixel density, up to the source frame's
      // 1920px width. A lower mobile cap blurs the animated frame after the
      // full-quality poster is replaced by canvas.
      const ratio = Math.min(window.devicePixelRatio || 1, 1920 / Math.max(1, rect.width));
      const width = Math.max(1, Math.round(rect.width * ratio));
      const height = Math.max(1, Math.round(rect.height * ratio));
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
        force = true;
      }
      const context = element.getContext('2d', { alpha: true });
      if (!context) return;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.clearRect(0, 0, width, height);
      context.drawImage(memory.get(available), 0, 0, width, height);
      if (blending) {
        context.globalAlpha = current.current - first;
        context.drawImage(memory.get(second), 0, 0, width, height);
        context.globalAlpha = 1;
      }
      if (poster.current) poster.current.style.opacity = '0';
      drawn.current = frameKey;
      lastWidth = width;
      lastHeight = height;
    };
    const trim = (limit = cacheLimit) => {
      if (memory.size <= limit) return;
      const keep = new Set([...memory.keys()]
        .sort((a, b) => Math.abs(a - current.current) - Math.abs(b - current.current))
        .slice(0, limit));
      for (const key of memory.keys()) if (!keep.has(key)) memory.delete(key);
    };
    const cancelPending = (shouldCancel) => {
      for (const [index, image] of inFlight) {
        if (!shouldCancel(index)) continue;
        inFlight.delete(index);
        image.onload = null;
        image.onerror = null;
        image.removeAttribute('src');
      }
    };
    const pump = () => {
      if (!active.current || !pageVisible) return;
      const target = Math.round(current.current);
      // A quick scroll can make queued prefetches obsolete. Give the visible pose priority.
      cancelPending((index) => Math.abs(index - target) > (mobile ? 5 : 9));
      if (inFlight.has(target)) inFlight.get(target).fetchPriority = 'high';
      const order = [target, Math.floor(current.current), Math.ceil(current.current)];
      for (let d = 1; d <= (mobile ? 3 : 7); d++) {
        order.push(clamp(target + d * direction.current, 0, LAST));
        if (d <= 2) order.push(clamp(target - d * direction.current, 0, LAST));
      }
      for (const index of order) {
        if (memory.has(index) || inFlight.has(index) || missing.has(index)) continue;
        if (index === 0 && posterElement?.naturalWidth) {
          memory.set(0, posterElement);
          trim();
          draw();
          continue;
        }
        if (index === 0 && posterElement && !posterElement.complete) continue;
        if (inFlight.size >= concurrency) break;
        const img = new Image();
        img.decoding = 'async';
        img.fetchPriority = index === target ? 'high' : 'low';
        inFlight.set(index, img);
        img.onload = async () => {
          let timeout;
          try {
            await Promise.race([img.decode(), new Promise((resolve) => { timeout = setTimeout(resolve, 900); })]);
          } catch { /* The loaded image can still be drawn. */ }
          clearTimeout(timeout);
          if (inFlight.get(index) !== img) return;
          inFlight.delete(index);
          if (!alive.current) return;
          // An image that completed after leaving the hero must not refill its cache.
          if (!active.current || !pageVisible) return;
          memory.set(index, img);
          trim();
          draw();
          pump();
        };
        img.onerror = () => {
          if (inFlight.get(index) !== img) return;
          inFlight.delete(index);
          const attempts = (retries.get(index) || 0) + 1;
          retries.set(index, attempts);
          if (attempts >= 2) missing.add(index);
          if (alive.current && index === target && !memory.size && attempts >= 2) setFailed(true);
          if (alive.current) pump();
        };
        img.src = frameURL(index);
      }
    };
    const update = () => {
      raf = 0;
      if (!active.current || !pageVisible) return;
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextProgress = clamp(-rect.top / Math.max(1, rect.height - (el.firstElementChild?.clientHeight || window.innerHeight)), 0, 1);
      const next = frameAt(nextProgress);
      direction.current = next >= current.current ? 1 : -1;
      current.current = next;
      if (Math.abs(lastProgress - nextProgress) > .003) {
        lastProgress = nextProgress;
        const opacity = introVisibility(nextProgress, false);
        intro.current.style.opacity = opacity;
        intro.current.style.transform = `translate3d(0, ${-18 * (1 - opacity)}px, 0)`;
        intro.current.style.pointerEvents = opacity < .05 ? 'none' : '';
        intro.current.inert = opacity < .02;
        artwork.current.style.setProperty('--sequence-correction', `${Math.max(0, 1 - next / 80) * 11}vw`);
      }
      draw();
      pump();
    };
    const scroll = () => { if (active.current && pageVisible && !raf) raf = requestAnimationFrame(update); };
    let listening = false;
    const listenForScroll = (enabled) => {
      if (enabled === listening) return;
      listening = enabled;
      if (enabled) window.addEventListener('scroll', scroll, { passive: true });
      else window.removeEventListener('scroll', scroll);
    };
    const seedPoster = () => {
      if (!alive.current || !posterElement?.naturalWidth) return;
      memory.set(0, posterElement);
      if (active.current && pageVisible) { draw(); pump(); }
    };
    posterElement?.addEventListener('load', seedPoster);
    if (posterElement?.complete) seedPoster();
    const observer = new IntersectionObserver(([entry]) => {
      active.current = entry.isIntersecting;
      listenForScroll(active.current);
      if (active.current) scroll();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        cancelPending(() => true);
        // Canvas keeps its last visible pixels; retain only nearby sources for return scrolling.
        trim(2);
      }
    }, { rootMargin: '800px 0px' });
    observer.observe(section.current);
    const resize = new ResizeObserver(() => { if (active.current && pageVisible) { draw(true); scroll(); } });
    resize.observe(canvas.current);
    const visibilityChange = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) scroll();
      else { cancelAnimationFrame(raf); raf = 0; cancelPending(() => true); trim(2); }
    };
    document.addEventListener('visibilitychange', visibilityChange);
    window.addEventListener('resize', scroll);
    return () => {
      alive.current = false;
      active.current = false;
      observer.disconnect(); resize.disconnect();
      posterElement?.removeEventListener('load', seedPoster);
      document.removeEventListener('visibilitychange', visibilityChange);
      listenForScroll(false);
      window.removeEventListener('resize', scroll);
      cancelAnimationFrame(raf);
      memory.clear();
      cancelPending(() => true);
      missing.clear();
      if (posterElement) posterElement.style.opacity = '1';
    };
  }, [reduced]);

  return (
    <section ref={section} className={`sequence-hero ${reduced ? 'sequence-reduced' : ''}`} aria-label="CodeChef ABESEC introduction">
      <div className="sequence-stage">
        <div ref={intro} className="sequence-intro" style={{ opacity: 1, transform: 'translate3d(0, 0px, 0)' }}>
          <ParticleMotto reduced={reduced} />
          <p className="sequence-tagline-subtitle">Code <span aria-hidden="true">·</span> Collab <span aria-hidden="true">·</span> Conquer</p>
          <Link className="text-link" to="/events">Explore events <span aria-hidden="true">↗</span></Link>
        </div>
        <div ref={artwork} className="sequence-image" style={{ '--sequence-correction': `${reduced ? 0 : 11}vw` }} aria-hidden="true">
          <img ref={poster} src={reduced ? frameURL(210) : frameURL(0)} alt="" fetchPriority="high" width="1920" height="1080" />
          {!reduced && !failed && <canvas ref={canvas} width="1920" height="1080" />}
        </div>
        {!reduced && <a className="sequence-skip" href="#chapter">Skip animation ↘</a>}
      </div>
    </section>
  );
}
