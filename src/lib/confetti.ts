import confetti from 'canvas-confetti';

const PALETTE = ['#E8788A', '#F7B79A', '#D9A441', '#FBE9E1', '#C97B8B', '#9C7FA6'];

let reduceMotionOverride = false;

export function setReducedMotion(value: boolean): void {
  reduceMotionOverride = value;
}

function prefersReduced(): boolean {
  if (reduceMotionOverride) return true;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function burst(origin?: { x?: number; y?: number }, particleCount = 90): void {
  if (prefersReduced()) return;
  void confetti({
    particleCount,
    spread: 72,
    startVelocity: 38,
    scalar: 0.9,
    ticks: 180,
    origin: origin ?? { x: 0.5, y: 0.6 },
    colors: PALETTE,
    disableForReducedMotion: true,
  });
}

export function celebrate(): void {
  if (prefersReduced()) return;
  const end = Date.now() + 1400;
  const frame = () => {
    void confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: PALETTE });
    void confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: PALETTE });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  void confetti({
    particleCount: 160,
    spread: 110,
    startVelocity: 45,
    origin: { x: 0.5, y: 0.5 },
    colors: PALETTE,
    disableForReducedMotion: true,
  });
}