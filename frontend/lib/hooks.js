import { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

// Re-renders every `ms` so relative times ("Updated 4 min ago") and the Live
// indicator stay truthful even when no new data arrives.
export function useNow(ms = 15000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return now;
}

// Tweens toward `target` ONLY when the real value changes. The first value is
// shown immediately (no fake count-up from zero on page load).
export function useAnimatedNumber(target, { duration = 700, decimals = 0 } = {}) {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef(0);

  useEffect(() => {
    if (target == null || !Number.isFinite(target)) { setDisplay(target); fromRef.current = target; return; }
    const from = fromRef.current;
    if (from == null || !Number.isFinite(from) || reduced || from === target) {
      setDisplay(target); fromRef.current = target; return;
    }
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * eased;
      fromRef.current = v;
      setDisplay(v);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
      else { fromRef.current = target; setDisplay(target); }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, reduced]);

  if (display == null || !Number.isFinite(display)) return display;
  const f = Math.pow(10, decimals);
  return Math.round(display * f) / f;
}

// Returns true for ~1.2 s after `key` changes (not on first mount). Used to
// flash a card when a genuinely new reading arrives.
export function useFlashOnChange(key, ms = 1200) {
  const [flash, setFlash] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setFlash(true);
    const t = setTimeout(() => setFlash(false), ms);
    return () => clearTimeout(t);
  }, [key, ms]);
  return flash;
}
