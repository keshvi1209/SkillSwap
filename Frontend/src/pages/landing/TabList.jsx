import { useRef } from "react";
import { AnimatedBackground } from "../../components/motion-primitives/animated-background";
import { cn } from "../../lib/cn";

/**
 * Segmented tab control shared by landing sections: an ARIA tablist with a sliding
 * selected pill (Motion Primitives AnimatedBackground) and arrow-key, Home and End
 * support. Scrolls sideways, edge to edge, when it doesn't fit.
 *
 * Each tab gets id `${idPrefix}-tab-${item.id}` and controls the element `panelId`.
 */
export default function TabList({ items, active, onChange, label, idPrefix, panelId, className }) {
  const tabRefs = useRef({});

  const onKeyDown = (event) => {
    const index = items.findIndex((item) => item.id === active);
    const last = items.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const { id } = items[next];
    onChange(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <div
      className={cn(
        "-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="inline-flex w-max gap-1 rounded-[14px] bg-ls-mist p-1"
      >
        <AnimatedBackground
          defaultValue={active}
          onValueChange={(id) => id && onChange(id)}
          className="rounded-[10px] bg-ls-card shadow-[0_1px_2px_rgb(18_22_20/0.08)] ring-1 ring-ls-line"
          transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
        >
          {items.map((item) => {
            const selected = active === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                data-id={item.id}
                type="button"
                role="tab"
                id={`${idPrefix}-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                className={cn(
                  "h-10 items-center whitespace-nowrap rounded-[10px] px-4 text-[15px] font-medium transition-colors duration-200",
                  selected ? "text-ls-ink" : "text-ls-ink-2 hover:text-ls-ink",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </AnimatedBackground>
      </div>
    </div>
  );
}
