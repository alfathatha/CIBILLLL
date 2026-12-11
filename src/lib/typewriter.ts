import { useCallback, useEffect, useRef, useState } from 'react';

interface Options {
  speed?: number;
  startDelay?: number;
  enabled?: boolean;
}

export function useTypewriter(text: string, options: Options = {}) {
  const { speed = 26, startDelay = 350, enabled = true } = options;
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const speedRef = useRef(false);
  const doneRef = useRef(false);
  const positionRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    if (doneRef.current) return;
    positionRef.current += 1;
    setIndex(positionRef.current);
    if (positionRef.current >= text.length) {
      doneRef.current = true;
      setDone(true);
      return;
    }
    const char = text[positionRef.current - 1];
    const delay = speedRef.current
      ? 5
      : char === '.' || char === '!' || char === '?'
        ? 240
        : char === ','
          ? 110
          : speed;
    timerRef.current = window.setTimeout(tick, delay);
  }, [speed, text.length]);

  useEffect(() => {
    if (!enabled) {
      positionRef.current = text.length;
      setIndex(text.length);
      setDone(true);
      return;
    }
    positionRef.current = 0;
    setIndex(0);
    setDone(false);
    doneRef.current = false;
    clearTimer();
    timerRef.current = window.setTimeout(tick, startDelay);
    return clearTimer;
  }, [text, enabled, speed, startDelay, tick, clearTimer]);

  const speedUp = useCallback(() => {
    speedRef.current = true;
  }, []);

  const finish = useCallback(() => {
    clearTimer();
    doneRef.current = true;
    positionRef.current = text.length;
    setIndex(text.length);
    setDone(true);
  }, [clearTimer, text.length]);

  return {
    text: text.slice(0, index),
    done,
    speedUp,
    finish,
  };
}