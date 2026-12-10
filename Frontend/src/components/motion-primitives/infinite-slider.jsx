/**
 * InfiniteSlider, from Motion Primitives (https://motion-primitives.com/docs/infinite-slider).
 * Ported to JSX. Changes:
 * - measures itself with ResizeObserver instead of the react-use-measure package;
 * - pauses while scrolled out of view;
 * - with reduced motion, shows the items once, wrapped, and doesn't move;
 * - the second (looping) copy of the children is aria-hidden.
 */
import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.div>; the lint config has no JSX member tracking
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";

function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

export function InfiniteSlider({
  children,
  gap = 16,
  speed = 100,
  speedOnHover,
  direction = "horizontal",
  reverse = false,
  className,
}) {
  const reduceMotion = useReducedMotion();
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const inView = useInView(outerRef);
  const { width, height } = useElementSize(trackRef);
  const [isHovering, setIsHovering] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [key, setKey] = useState(0);
  const translation = useMotionValue(0);
  const currentSpeed = isHovering && speedOnHover ? speedOnHover : speed;

  useEffect(() => {
    const size = direction === "horizontal" ? width : height;
    if (reduceMotion || !inView || size === 0) return undefined;

    const contentSize = size + gap;
    const from = reverse ? -contentSize / 2 : 0;
    const to = reverse ? 0 : -contentSize / 2;
    let controls;

    if (isTransitioning) {
      // Finish the current lap at the new speed, then loop again from the start.
      const remainingDistance = Math.abs(translation.get() - to);
      controls = animate(translation, [translation.get(), to], {
        ease: "linear",
        duration: remainingDistance / currentSpeed,
        onComplete: () => {
          setIsTransitioning(false);
          setKey((k) => k + 1);
        },
      });
    } else {
      controls = animate(translation, [from, to], {
        ease: "linear",
        duration: Math.abs(to - from) / currentSpeed,
        repeat: Infinity,
        repeatType: "loop",
        repeatDelay: 0,
        onRepeat: () => translation.set(from),
      });
    }
    return () => controls?.stop();
  }, [key, translation, currentSpeed, width, height, gap, isTransitioning, direction, reverse, reduceMotion, inView]);

  if (reduceMotion) {
    return (
      <div className={cn("overflow-hidden", className)}>
        <div className="flex flex-wrap" style={{ gap: `${gap}px`, flexDirection: direction === "horizontal" ? "row" : "column" }}>
          {children}
        </div>
      </div>
    );
  }

  const hoverProps = speedOnHover
    ? {
        onHoverStart: () => {
          setIsTransitioning(true);
          setIsHovering(true);
        },
        onHoverEnd: () => {
          setIsTransitioning(true);
          setIsHovering(false);
        },
      }
    : {};

  return (
    <div ref={outerRef} className={cn("overflow-hidden", className)}>
      <motion.div
        ref={trackRef}
        className="flex w-max"
        style={{
          ...(direction === "horizontal" ? { x: translation } : { y: translation }),
          gap: `${gap}px`,
          flexDirection: direction === "horizontal" ? "row" : "column",
        }}
        {...hoverProps}
      >
        {children}
        <div aria-hidden="true" className="contents">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
