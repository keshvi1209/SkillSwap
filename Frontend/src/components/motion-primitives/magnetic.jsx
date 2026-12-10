// Motion Primitives — Magnetic (upstream: components/core/magnetic.tsx).
// Changes from upstream:
// - Only active for a fine pointer that can hover (mouse/trackpad), and never when
//   the user prefers reduced motion; otherwise children render without a wrapper effect.
// - The pointermove listener is attached only while the pointer is in the action
//   area, instead of listening to every mouse move on the page all the time.
// - Accepts className, and resets to centre when the pointer leaves.
import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.x>; the lint config has no JSX member tracking
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const SPRING_CONFIG = { stiffness: 26.7, damping: 4.1, mass: 0.2 };
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function useFinePointer() {
  const [fine, setFine] = useState(() => typeof window !== "undefined" && window.matchMedia(FINE_POINTER).matches);
  useEffect(() => {
    const query = window.matchMedia(FINE_POINTER);
    const update = () => setFine(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return fine;
}

export function Magnetic({
  children,
  intensity = 0.6,
  range = 100,
  actionArea = "self",
  springOptions = SPRING_CONFIG,
  className,
}) {
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const enabled = finePointer && !reduceMotion;

  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, springOptions);
  const springY = useSpring(y, springOptions);

  // Follow the pointer only while it's inside the action area.
  useEffect(() => {
    if (!enabled || !isHovered) return;

    const handleMove = (e) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const distanceX = e.clientX - (rect.left + rect.width / 2);
      const distanceY = e.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(distanceX, distanceY);

      if (distance <= range) {
        const scale = 1 - distance / range;
        x.set(distanceX * intensity * scale);
        y.set(distanceY * intensity * scale);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    document.addEventListener("pointermove", handleMove);
    return () => {
      document.removeEventListener("pointermove", handleMove);
      x.set(0);
      y.set(0);
    };
  }, [enabled, isHovered, intensity, range, x, y]);

  // "parent" and "global" action areas.
  useEffect(() => {
    if (!enabled) return;
    if (actionArea === "parent" && ref.current?.parentElement) {
      const parent = ref.current.parentElement;
      const enter = () => setIsHovered(true);
      const leave = () => setIsHovered(false);
      parent.addEventListener("pointerenter", enter);
      parent.addEventListener("pointerleave", leave);
      return () => {
        parent.removeEventListener("pointerenter", enter);
        parent.removeEventListener("pointerleave", leave);
      };
    }
    if (actionArea === "global") {
      setIsHovered(true);
      return () => setIsHovered(false);
    }
  }, [enabled, actionArea]);

  const self = enabled && actionArea === "self";

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerEnter={self ? () => setIsHovered(true) : undefined}
      onPointerLeave={self ? () => setIsHovered(false) : undefined}
      style={enabled ? { x: springX, y: springY } : undefined}
    >
      {children}
    </motion.div>
  );
}
