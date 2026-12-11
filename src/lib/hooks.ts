import { useCallback, useEffect, useRef, useState } from 'react';
import { countdownParts, type CountdownParts } from './date';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    try {
      return window.matchMedia(query).matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(query);
    } catch {
      return;
    }
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function useCountdown(target: Date): CountdownParts {
  const [parts, setParts] = useState<CountdownParts>(() => countdownParts(target));
  useEffect(() => {
    const id = window.setInterval(() => setParts(countdownParts(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);
  return parts;
}

export function useVibration(enabled: boolean): (pattern: number | number[]) => void {
  return useCallback(
    (pattern: number | number[]) => {
      if (!enabled) return;
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Getar tidak tersedia.
      }
    },
    [enabled],
  );
}

interface DeviceMotionEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export async function requestMotionPermission(): Promise<boolean> {
  try {
    const Ctor = (window as unknown as { DeviceMotionEvent?: DeviceMotionEventWithPermission }).DeviceMotionEvent;
    if (Ctor && typeof Ctor.requestPermission === 'function') {
      const result = await Ctor.requestPermission();
      return result === 'granted';
    }
    return true;
  } catch {
    return false;
  }
}

export function useShakeDetector(active: boolean, onShake: () => void, threshold = 17): void {
  const lastFired = useRef(0);
  const cb = useRef(onShake);
  cb.current = onShake;

  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;
    const handler = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x == null || acc.y == null || acc.z == null) return;
      const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const now = Date.now();
      if (magnitude > threshold && now - lastFired.current > 900) {
        lastFired.current = now;
        cb.current();
      }
    };
    window.addEventListener('devicemotion', handler);
    return () => window.removeEventListener('devicemotion', handler);
  }, [active, threshold]);
}