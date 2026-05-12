"use client";

import { useEffect, useRef, useState } from "react";

interface CounterConfig {
  target: number;
  durationMs?: number;
  startDelayMs?: number;
  decimalPlaces?: number;
}

/**
 * Animates a number from 0 to `target` using a cubic ease-out curve.
 * Returns the current animated value, updating on each animation frame.
 */
export function useAnimatedCounter({
  target,
  durationMs = 1600,
  startDelayMs = 0,
  decimalPlaces = 0,
}: CounterConfig): number {
  const [displayValue, setDisplayValue] = useState(0);
  const frameHandle = useRef<number | null>(null);
  const startTimestamp = useRef<number | null>(null);

  useEffect(() => {
    if (target === 0) {
      setDisplayValue(0);
      return;
    }

    const delayTimer = setTimeout(() => {
      const tick = (timestamp: number) => {
        if (!startTimestamp.current) {
          startTimestamp.current = timestamp;
        }

        const elapsed = timestamp - startTimestamp.current;
        const progress = Math.min(elapsed / durationMs, 1);

        // Cubic ease-out: decelerates as it approaches the target
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        setDisplayValue(parseFloat(current.toFixed(decimalPlaces)));

        if (progress < 1) {
          frameHandle.current = requestAnimationFrame(tick);
        } else {
          setDisplayValue(target);
        }
      };

      frameHandle.current = requestAnimationFrame(tick);
    }, startDelayMs);

    return () => {
      clearTimeout(delayTimer);
      if (frameHandle.current !== null) {
        cancelAnimationFrame(frameHandle.current);
      }
      startTimestamp.current = null;
    };
  }, [target, durationMs, startDelayMs, decimalPlaces]);

  return displayValue;
}
