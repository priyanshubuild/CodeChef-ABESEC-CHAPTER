import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ParticleMotto from './ParticleMotto';

const LAST = 317;
const POINTS = [
  [0, 0],
  [.14, 62],
  [.34, 130],
  [.56, 220],
  [.69, 265],
  [.89, 317],
  [1, 317],
];
const MOBILE_QUERY = '(max-width: 700px)';

const frameURL = (index, mobile) =>
  `/${mobile ? 'macbook-sequence-mobile' : 'macbook-sequence'}/laptop-${String(index).padStart(4, '0')}.webp`;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function frameAt(progress) {
  for (let i = 1; i < POINTS.length; i++) {
    if (progress <= POINTS[i][0]) {
      const [p0, f0] = POINTS[i - 1];
      const [p1, f1] = POINTS[i];
      // Keep the fractional frame so interpolation and the closing 20 poses glide smoothly.
      return clamp(f0 + (progress - p0) / (p1 - p0) * (f1 - f0), 0, LAST);
    }
  }
  return LAST;
}

function progressAt(frame) {
  for (let i = 1; i < POINTS.length; i++) {
    if (frame <= POINTS[i][1]) {
      const [p0, f0] = POINTS[i - 1];
      const [p1, f1] = POINTS[i];
      if (f1 === f0) return p0;
      return clamp(p0 + (frame - f0) / (f1 - f0) * (p1 - p0), 0, 1);
    }
  }
  return 1;
}

function introVisibility(progress, mobile, reduced) {
  if (reduced) return 1;
  // Hold the wide motto while the lid is closed; fade smoothly as it opens toward the headline.
  const start = mobile ? .045 : .06;
  const end = mobile ? .14 : .16;
  const t = clamp((progress - start) / (end - start), 0, 1);
  return 1 - t * t * (3 - 2 * t);
}

// Build a deterministic progressive fill order: coarse -> medium -> fine -> full.
const SKELETON_ORDER = (() => {
  const seen = new Set();
  const order = [];
  for (const stride of [16, 4, 2, 1]) {
    for (let i = 0; i <= LAST; i += stride) {
      if (!seen.has(i)) { seen.add(i); order.push(i); }
    }
    if (!seen.has(LAST)) { seen.add(LAST); order.push(LAST); }
  }
  return order;
})();

export default function SequenceHero() {
  const section = useRef(null);
  const canvas = useRef(null);
  const poster = useRef(null);
  const intro = useRef(null);
  const artwork = useRef(null);

  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [failed, setFailed] = useState(false);
  const initialMobile = typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) return;

    const sectionEl = section.current;
    const canvasEl = canvas.current;
    const posterEl = poster.current;
    const introEl = intro.current;
    const artworkEl = artwork.current;
    if (!sectionEl || !canvasEl) return;

    const context = canvasEl.getContext('2d', { alpha: true });
    if (!context) return;

    let disposed = false;
    let mobile = window.matchMedia(MOBILE_QUERY).matches;
    let sourceWidth = mobile ? 960 : 1440;
    let bitmapLimit = mobile ? 36 : 40;
    let concurrency = mobile ? 4 : 6;

    // Compressed WebP Blobs for the full 318-frame sequence fit in ~4.5 MB (mobile) / ~9.6 MB (desktop).
    const blobs = new Map();
    // Rolling pool of already-decoded ImageBitmaps ready for instant GPU drawImage().
    const bitmaps = new Map();
    const decoding = new Set();
    const inFlight = new Map();
    const missing = new Set();
    const retries = new Map();

    let targetFrame = 0;
    let renderedFrame = 0;
    let currentProgress = 0;
    let drawnKey = -1;
    let direction = 1;
    let active = true;
    let pageVisible = document.visibilityState === 'visible';
    let raf = 0;
    let lastTime = 0;
    let lastIntroKey = '';
    let lastCorrection = '';
    let lastExitKey = '';
    let lastLiftKey = '';

    // Cached geometry updated by ResizeObserver so the scroll/rAF loop does zero forced layouts.
    let scrollRange = Math.max(1, sectionEl.offsetHeight - (sectionEl.firstElementChild?.clientHeight || window.innerHeight));
    let canvasCssWidth = canvasEl.clientWidth || window.innerWidth;
    let canvasCssHeight = canvasEl.clientHeight || Math.round(canvasCssWidth * 9 / 16);

    const syncCanvasBackingSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const ratio = Math.min(dpr, sourceWidth / Math.max(1, canvasCssWidth));
      const width = Math.max(1, Math.round(canvasCssWidth * ratio));
      const height = Math.max(1, Math.round(canvasCssHeight * ratio));
      if (canvasEl.width !== width || canvasEl.height !== height) {
        canvasEl.width = width;
        canvasEl.height = height;
        drawnKey = -1;
        return true;
      }
      return false;
    };
    syncCanvasBackingSize();

    const trimBitmaps = (limit = bitmapLimit) => {
      if (bitmaps.size <= limit) return;
      const anchor = targetFrame;
      const sorted = [...bitmaps.keys()].sort((a, b) => Math.abs(a - anchor) - Math.abs(b - anchor));
      for (let i = limit; i < sorted.length; i++) {
        const key = sorted[i];
        const entry = bitmaps.get(key);
        entry?.dispose?.();
        bitmaps.delete(key);
      }
    };

    const draw = (force = false) => {
      if (disposed) return;
      const nearest = clamp(Math.round(renderedFrame), 0, LAST);
      let primary = bitmaps.has(nearest) ? nearest : undefined;
      if (primary === undefined && bitmaps.size) {
        let bestDist = Infinity;
        for (const key of bitmaps.keys()) {
          const dist = Math.abs(key - renderedFrame);
          if (dist < bestDist) { bestDist = dist; primary = key; }
        }
      }
      if (primary === undefined) return;
      if (renderedFrame === 0 && !bitmaps.has(0)) return;

      if (!force && drawnKey === primary) return;

      const w = canvasEl.width;
      const h = canvasEl.height;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.clearRect(0, 0, w, h);
      context.drawImage(bitmaps.get(primary).image, 0, 0, w, h);
      if (posterEl && posterEl.style.display !== 'none') {
        posterEl.style.opacity = '0';
        posterEl.style.display = 'none';
      }
      drawnKey = primary;
    };

    const decodeBlob = async (index, blob) => {
      if (disposed || bitmaps.has(index) || decoding.has(index)) return;
      decoding.add(index);
      try {
        let bitmap = null;
        if (typeof createImageBitmap === 'function') {
          bitmap = await createImageBitmap(blob);
        }
        if (disposed) { bitmap?.close?.(); return; }
        if (bitmap) {
          bitmaps.set(index, { image: bitmap, dispose: () => bitmap.close() });
        } else {
          // Fallback for environments without createImageBitmap(Blob)
          const objectUrl = URL.createObjectURL(blob);
          const img = new Image();
          img.decoding = 'async';
          img.src = objectUrl;
          await img.decode().catch(() => {});
          URL.revokeObjectURL(objectUrl);
          if (disposed) return;
          bitmaps.set(index, { image: img });
        }
        trimBitmaps();
        if (Math.abs(index - renderedFrame) <= 2 || !bitmaps.has(Math.round(renderedFrame))) {
          draw();
        }
      } catch {
        // Ignore transient decode failure; fallback to nearest cached frame.
      } finally {
        decoding.delete(index);
      }
    };

    const warmLocalWindow = () => {
      const center = Math.round(targetFrame);
      const localRadius = mobile ? 10 : 14;
      for (let d = 0; d <= localRadius; d++) {
        const ahead = clamp(center + d * direction, 0, LAST);
        if (!bitmaps.has(ahead) && blobs.has(ahead)) decodeBlob(ahead, blobs.get(ahead));
        if (d > 0 && d <= 5) {
          const behind = clamp(center - d * direction, 0, LAST);
          if (!bitmaps.has(behind) && blobs.has(behind)) decodeBlob(behind, blobs.get(behind));
        }
      }
    };

    const fetchFrame = (index, highPriority) => {
      if (disposed || blobs.has(index) || inFlight.has(index) || missing.has(index)) return;
      const controller = new AbortController();
      inFlight.set(index, controller);
      fetch(frameURL(index, mobile), {
        signal: controller.signal,
        priority: highPriority ? 'high' : 'low',
      })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        })
        .then((blob) => {
          if (inFlight.get(index) !== controller) return;
          inFlight.delete(index);
          if (disposed) return;
          blobs.set(index, blob);
          const dist = Math.abs(index - targetFrame);
          if (dist <= (mobile ? 12 : 16) || bitmaps.size < 16) {
            decodeBlob(index, blob);
          }
          pump();
        })
        .catch((err) => {
          if (inFlight.get(index) !== controller) return;
          inFlight.delete(index);
          if (disposed || err?.name === 'AbortError') return;
          const attempts = (retries.get(index) || 0) + 1;
          retries.set(index, attempts);
          if (attempts >= 2) missing.add(index);
          if (index === Math.round(targetFrame) && !bitmaps.size && attempts >= 2) setFailed(true);
          pump();
        });
    };

    const pump = () => {
      if (disposed || !pageVisible) return;
      warmLocalWindow();
      if (inFlight.size >= concurrency) return;

      const center = Math.round(targetFrame);
      const immediate = [center, clamp(center + direction, 0, LAST), clamp(center - direction, 0, LAST)];
      for (let d = 2; d <= (mobile ? 8 : 12); d++) {
        immediate.push(clamp(center + d * direction, 0, LAST));
        if (d <= 4) immediate.push(clamp(center - d * direction, 0, LAST));
      }

      for (const index of immediate) {
        if (inFlight.size >= concurrency) return;
        if (!blobs.has(index) && !inFlight.has(index) && !missing.has(index)) {
          fetchFrame(index, Math.abs(index - center) <= 3);
        }
      }

      // Only continue full background preloading while hero is active or warm.
      if (!active && blobs.size > 64) return;
      for (const index of SKELETON_ORDER) {
        if (inFlight.size >= concurrency) return;
        if (!blobs.has(index) && !inFlight.has(index) && !missing.has(index)) {
          fetchFrame(index, false);
        }
      }
    };

    const syncOverlays = (frame, progress) => {
      const frameProgress = progressAt(frame);
      const opacity = introVisibility(frameProgress, mobile, false);
      const opacityKey = opacity.toFixed(3);
      if (introEl && opacityKey !== lastIntroKey) {
        lastIntroKey = opacityKey;
        introEl.style.opacity = opacityKey;
        introEl.style.transform = `translate3d(0, ${(-18 * (1 - opacity)).toFixed(2)}px, 0)`;
        introEl.style.pointerEvents = opacity < .05 ? 'none' : '';
        introEl.inert = opacity < .02;
      }
      if (artworkEl) {
        const corr = `${(Math.max(0, 1 - frame / 80) * 11).toFixed(3)}vw`;
        if (corr !== lastCorrection) {
          lastCorrection = corr;
          artworkEl.style.setProperty('--sequence-correction', corr);
        }
        // On narrow screens, glide the laptop up toward viewport center as the motto fades out.
        let liftVal = '0svh';
        if (mobile) {
          const liftT = clamp((frameProgress - .04) / .18, 0, 1);
          const easedLift = liftT * liftT * (3 - 2 * liftT);
          liftVal = `${(-21 * easedLift).toFixed(2)}svh`;
        }
        if (liftVal !== lastLiftKey) {
          lastLiftKey = liftVal;
          artworkEl.style.setProperty('--sequence-lift', liftVal);
        }
        // After the lid shuts flat at 89%, soften scale & opacity gently across 91%-100% for a seamless sticky handoff.
        const exitT = clamp((progress - .91) / .09, 0, 1);
        const easedExit = exitT * exitT * (3 - 2 * exitT);
        const exitKey = easedExit.toFixed(3);
        if (exitKey !== lastExitKey) {
          lastExitKey = exitKey;
          artworkEl.style.setProperty('--sequence-exit-scale', (1 - easedExit * .035).toFixed(4));
          artworkEl.style.setProperty('--sequence-exit-opacity', (1 - easedExit * .42).toFixed(3));
        }
      }
    };

    const tick = (now) => {
      raf = 0;
      if (disposed || !active || !pageVisible) return;
      const dt = lastTime ? clamp((now - lastTime) / 1000, 0.001, 0.05) : 1 / 60;
      lastTime = now;

      const diff = targetFrame - renderedFrame;
      if (Math.abs(diff) < 0.015) {
        renderedFrame = targetFrame;
      } else {
        const speed = mobile ? 20 : 28;
        const maxStep = (mobile ? 320 : 480) * dt;
        const rawStep = diff * (1 - Math.exp(-speed * dt));
        renderedFrame += clamp(rawStep, -maxStep, maxStep);
      }

      syncOverlays(renderedFrame, currentProgress);
      warmLocalWindow();
      draw();

      if (Math.abs(targetFrame - renderedFrame) >= 0.015) {
        raf = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (!raf && active && pageVisible) {
        lastTime = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      if (!active || !pageVisible) return;
      const rectTop = sectionEl.getBoundingClientRect().top;
      currentProgress = clamp(-rectTop / scrollRange, 0, 1);
      const nextTarget = frameAt(currentProgress);
      if (nextTarget !== targetFrame) {
        direction = nextTarget >= targetFrame ? 1 : -1;
        targetFrame = nextTarget;
      }
      syncOverlays(renderedFrame, currentProgress);
      ensureLoop();
      pump();
    };

    const seedPoster = () => {
      if (disposed || !posterEl?.naturalWidth) return;
      if (!bitmaps.has(0)) {
        bitmaps.set(0, { image: posterEl });
      }
      if (active && pageVisible) {
        draw(true);
        pump();
      }
    };
    posterEl?.addEventListener('load', seedPoster);
    if (posterEl?.complete) seedPoster();

    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) {
        onScroll();
        pump();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
        // Keep a generous 20-frame window decoded and keep all compressed Blobs for instant return.
        trimBitmaps(20);
      }
    }, { rootMargin: '900px 0px' });
    observer.observe(sectionEl);

    const resize = new ResizeObserver(() => {
      const nextMobile = window.matchMedia(MOBILE_QUERY).matches;
      const tierChanged = nextMobile !== mobile;
      if (tierChanged) {
        mobile = nextMobile;
        sourceWidth = mobile ? 960 : 1440;
        bitmapLimit = mobile ? 36 : 40;
        concurrency = mobile ? 4 : 6;
        for (const controller of inFlight.values()) controller.abort();
        inFlight.clear();
        blobs.clear();
        for (const entry of bitmaps.values()) entry.dispose?.();
        bitmaps.clear();
        missing.clear();
        retries.clear();
        drawnKey = -1;
        lastLiftKey = '';
        if (posterEl) {
          posterEl.style.display = '';
          posterEl.style.opacity = '1';
          posterEl.src = frameURL(0, mobile);
        }
      }
      scrollRange = Math.max(1, sectionEl.offsetHeight - (sectionEl.firstElementChild?.clientHeight || window.innerHeight));
      canvasCssWidth = canvasEl.clientWidth || window.innerWidth;
      canvasCssHeight = canvasEl.clientHeight || Math.round(canvasCssWidth * 9 / 16);
      const resized = syncCanvasBackingSize();
      if (active && pageVisible && (resized || tierChanged)) {
        draw(true);
        onScroll();
      }
    });
    resize.observe(canvasEl);
    resize.observe(sectionEl);

    const visibilityChange = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) {
        onScroll();
        pump();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
        trimBitmaps(16);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', visibilityChange);
    // Sync initial scroll position immediately (snap if reloading mid-page) and start warmup.
    currentProgress = clamp(-sectionEl.getBoundingClientRect().top / scrollRange, 0, 1);
    const initialFrame = frameAt(currentProgress);
    targetFrame = initialFrame;
    renderedFrame = initialFrame;
    syncOverlays(initialFrame, currentProgress);
    pump();

    return () => {
      disposed = true;
      active = false;
      observer.disconnect();
      resize.disconnect();
      posterEl?.removeEventListener('load', seedPoster);
      document.removeEventListener('visibilitychange', visibilityChange);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      for (const controller of inFlight.values()) controller.abort();
      inFlight.clear();
      blobs.clear();
      for (const entry of bitmaps.values()) entry.dispose?.();
      bitmaps.clear();
      missing.clear();
      if (posterEl) {
        posterEl.style.display = '';
        posterEl.style.opacity = '1';
      }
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
          <img
            ref={poster}
            src={frameURL(reduced ? 210 : 0, initialMobile)}
            alt=""
            fetchPriority="high"
            width={initialMobile ? 960 : 1440}
            height={initialMobile ? 540 : 810}
          />
          {!reduced && !failed && (
            <canvas
              ref={canvas}
              width={initialMobile ? 960 : 1440}
              height={initialMobile ? 540 : 810}
            />
          )}
        </div>
        {!reduced && <a className="sequence-skip" href="#chapter">Skip animation ↘</a>}
      </div>
    </section>
  );
}
