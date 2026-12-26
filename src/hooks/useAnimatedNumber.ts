import { useEffect, useRef, useState } from 'react';

export function useAnimatedNumber(target: number, durationMs = 260): number {
  const [display, setDisplay] = useState(target);
  const startValueRef = useRef(target);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || display === target) {
      setDisplay(target);
      startValueRef.current = target;
      return;
    }

    startValueRef.current = display;
    startTimeRef.current = null;

    let rafId = 0;
    const tick = (now: number) => {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(
        startValueRef.current + (target - startValueRef.current) * eased
      );
      setDisplay(current);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return display;
}
