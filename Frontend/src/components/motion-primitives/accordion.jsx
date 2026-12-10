// Motion Primitives — Accordion (upstream: components/core/accordion.tsx).
// Changes from upstream:
// - Items share their value/expanded state through context instead of cloneElement,
//   so a trigger can sit inside a heading without stray props reaching the DOM.
// - overflow-hidden moved from the item to the animated panel, so the trigger's
//   focus ring isn't clipped.
// - ARIA: trigger ↔ panel linked with ids (aria-controls / role="region" +
//   aria-labelledby). Arrow Up/Down, Home and End move between triggers.
// - The open/close animation is instant when the user prefers reduced motion.
import { createContext, useContext, useId, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.x>; the lint config has no JSX member tracking
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";

const AccordionContext = createContext(undefined);
const ItemContext = createContext(undefined);

function useAccordion() {
  const context = useContext(AccordionContext);
  if (!context) throw new Error("useAccordion must be used within an Accordion");
  return context;
}

function useAccordionItem() {
  const context = useContext(ItemContext);
  if (!context) throw new Error("Accordion triggers and content must be inside an AccordionItem");
  return context;
}

const TRIGGER = "[data-accordion-trigger]";

/** Arrow Up/Down, Home and End move focus between this accordion's triggers. */
function handleKeyDown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const root = event.currentTarget;
  const current = event.target.closest?.(TRIGGER);
  if (!current || current.closest("[data-accordion-root]") !== root) return;

  const triggers = [...root.querySelectorAll(TRIGGER)].filter(
    (el) => el.closest("[data-accordion-root]") === root && !el.disabled,
  );
  const index = triggers.indexOf(current);
  const next = {
    ArrowDown: triggers[(index + 1) % triggers.length],
    ArrowUp: triggers[(index - 1 + triggers.length) % triggers.length],
    Home: triggers[0],
    End: triggers[triggers.length - 1],
  }[event.key];

  event.preventDefault();
  next?.focus();
}

function Accordion({ children, className, transition, variants, expandedValue: externalValue, onValueChange }) {
  const [internalValue, setInternalValue] = useState(null);
  const expandedValue = externalValue !== undefined ? externalValue : internalValue;

  const toggleItem = (value) => {
    const newValue = expandedValue === value ? null : value;
    if (onValueChange) onValueChange(newValue);
    else setInternalValue(newValue);
  };

  return (
    <MotionConfig transition={transition}>
      <div className={cn("relative", className)} data-accordion-root="" onKeyDown={handleKeyDown}>
        <AccordionContext.Provider value={{ expandedValue, toggleItem, variants }}>{children}</AccordionContext.Provider>
      </div>
    </MotionConfig>
  );
}

function AccordionItem({ value, children, className }) {
  const { expandedValue } = useAccordion();
  const id = useId();
  const expanded = value === expandedValue;

  return (
    <ItemContext.Provider value={{ value, expanded, triggerId: `${id}-trigger`, contentId: `${id}-content` }}>
      <div className={className} {...(expanded ? { "data-expanded": "" } : { "data-closed": "" })}>
        {children}
      </div>
    </ItemContext.Provider>
  );
}

function AccordionTrigger({ children, className, ...rest }) {
  const { toggleItem } = useAccordion();
  const { value, expanded, triggerId, contentId } = useAccordionItem();

  return (
    <button
      type="button"
      id={triggerId}
      onClick={() => toggleItem(value)}
      aria-expanded={expanded}
      aria-controls={expanded ? contentId : undefined}
      data-accordion-trigger=""
      className={cn("group", className)}
      {...(expanded ? { "data-expanded": "" } : { "data-closed": "" })}
      {...rest}
    >
      {children}
    </button>
  );
}

const BASE_VARIANTS = {
  expanded: { height: "auto", opacity: 1 },
  collapsed: { height: 0, opacity: 0 },
};

function AccordionContent({ children, className }) {
  const { variants } = useAccordion();
  const { expanded, triggerId, contentId } = useAccordionItem();
  const reduceMotion = useReducedMotion();

  const combinedVariants = {
    expanded: { ...BASE_VARIANTS.expanded, ...variants?.expanded },
    collapsed: { ...BASE_VARIANTS.collapsed, ...variants?.collapsed },
  };

  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={combinedVariants}
          transition={reduceMotion ? { duration: 0 } : undefined}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
