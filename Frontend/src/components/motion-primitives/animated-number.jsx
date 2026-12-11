/**
 * AnimatedNumber, from Motion Primitives (https://motion-primitives.com/docs/animated-number).
 * Ported to JSX. Fix: the motion element is created once (useMemo) instead of on every
 * render, which upstream does and which remounts the element as the number changes.
 */
import { useEffect, useMemo } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { cn } from "../../lib/cn";

export function AnimatedNumber({ value, className, springOptions, as = "span" }) {
  const MotionComponent = useMemo(() => motion.create(as), [as]);
  const spring = useSpring(value, springOptions);
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString());

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <MotionComponent className={cn("tabular-nums", className)}>{display}</MotionComponent>;
}
