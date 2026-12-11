/**
 * AnimatedBackground, from Motion Primitives (https://motion-primitives.com/docs/animated-background).
 * Ported to JSX. Changes: the content wrapper is a <span> (it often sits inside a link),
 * the child's own mouse/click handlers still run, and with `enableHover` keyboard focus
 * moves the background too, so it follows Tab as well as the mouse.
 */
import { Children, cloneElement, useEffect, useId, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.span>; the lint config has no JSX member tracking
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../lib/cn";

export function AnimatedBackground({ children, defaultValue, onValueChange, className, transition, enableHover = false }) {
  const [activeId, setActiveId] = useState(null);
  const uniqueId = useId();

  const handleSetActiveId = (id) => {
    setActiveId(id);
    onValueChange?.(id);
  };

  useEffect(() => {
    if (defaultValue !== undefined) setActiveId(defaultValue);
  }, [defaultValue]);

  return Children.map(children, (child, index) => {
    const id = child.props["data-id"];
    const chain = (own, next) => (event) => {
      own?.(event);
      next(event);
    };

    const interactionProps = enableHover
      ? {
          onMouseEnter: chain(child.props.onMouseEnter, () => handleSetActiveId(id)),
          onMouseLeave: chain(child.props.onMouseLeave, () => handleSetActiveId(null)),
          onFocus: chain(child.props.onFocus, () => handleSetActiveId(id)),
          onBlur: chain(child.props.onBlur, () => handleSetActiveId(null)),
        }
      : { onClick: chain(child.props.onClick, () => handleSetActiveId(id)) };

    return cloneElement(
      child,
      {
        key: index,
        className: cn("relative inline-flex", child.props.className),
        "data-checked": activeId === id ? "true" : "false",
        ...interactionProps,
      },
      <>
        <AnimatePresence initial={false}>
          {activeId === id && (
            <motion.span
              layoutId={`background-${uniqueId}`}
              className={cn("absolute inset-0", className)}
              transition={transition}
              initial={{ opacity: defaultValue ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
        <span className="relative z-10">{child.props.children}</span>
      </>,
    );
  });
}
