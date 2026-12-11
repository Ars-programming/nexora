"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
} from "framer-motion";
import { useEffect } from "react";

/** A number that counts up to its value when it first appears, and moves when it changes. */
export function CountUp({ value }: { value: number }) {
  const isStill = useReducedMotionConfig();
  const count = useMotionValue(isStill ? value : 0);
  const rounded = useTransform(count, Math.round);

  useEffect(() => {
    if (isStill) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 0.6, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [count, value, isStill]);

  return (
    <>
      <motion.span aria-hidden="true">{rounded}</motion.span>
      <span className="sr-only">{value}</span>
    </>
  );
}
