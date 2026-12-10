/**
 * TextLoop, from Motion Primitives (https://motion-primitives.com/docs/text-loop).
 * Ported to JSX. Changes: it holds still on the first item when the person prefers
 * reduced motion, and pauses while the tab is hidden.
 */
import { Children, useEffect, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.span>; the lint config has no JSX member tracking
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";

const defaultVariants = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -20, opacity: 0 },
};

export function TextLoop({
  children,
  className,
  interval = 2,
  transition = { duration: 0.3 },
  variants,
  onIndexChange,
  trigger = true,
  mode = "popLayout",
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const items = Children.toArray(children);
  const running = trigger && !reduceMotion;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setCurrentIndex((current) => {
        const next = (current + 1) % items.length;
        onIndexChange?.(next);
        return next;
      });
    }, interval * 1000);
    return () => clearInterval(timer);
  }, [items.length, interval, onIndexChange, running]);

  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <AnimatePresence mode={mode} initial={false}>
        <motion.span
          key={currentIndex}
          className="inline-block"
          initial="initial"
          animate="animate"
          exit="exit"
          transition={transition}
          variants={variants || defaultVariants}
        >
          {items[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
