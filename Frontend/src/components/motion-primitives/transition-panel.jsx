/**
 * TransitionPanel, from Motion Primitives (https://motion-primitives.com/docs/transition-panel).
 * Ported to JSX. Extra props (id, role, aria-*) pass through to the wrapper element.
 */
// eslint-disable-next-line no-unused-vars -- used as <motion.div>; the lint config has no JSX member tracking
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../lib/cn";

export function TransitionPanel({ children, className, transition, variants, activeIndex, panelProps, ...motionProps }) {
  return (
    <div className={cn("relative", className)} {...panelProps}>
      <AnimatePresence initial={false} mode="popLayout" custom={motionProps.custom}>
        <motion.div
          key={activeIndex}
          variants={variants}
          transition={transition}
          initial="enter"
          animate="center"
          exit="exit"
          {...motionProps}
        >
          {children[activeIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
