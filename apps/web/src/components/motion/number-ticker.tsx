'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

/** Contador animado, no espírito do NumberTicker do Magic UI. */
export function NumberTicker({ value, format }: { value: number; format: (value: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = previous.current;
    previous.current = value;
    if (reduce) {
      node.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (current) => (node.textContent = format(Math.round(current))),
    });
    return () => controls.stop();
  }, [value, format, reduce]);

  return <span ref={ref}>{format(0)}</span>;
}
