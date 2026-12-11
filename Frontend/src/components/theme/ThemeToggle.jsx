// eslint-disable-next-line no-unused-vars -- used as <motion.span>; the lint config has no JSX member tracking
import { AnimatePresence, motion } from "motion/react";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";
import { useThemeMode } from "../../lib/themeMode";

const EASE = [0.22, 1, 0.36, 1];

const tones = {
  default: "text-ls-ink-2 hover:bg-ls-mist hover:text-ls-ink",
  deep: "text-brand-on-deep-2 hover:bg-white/10 hover:text-brand-on-deep",
};

/**
 * Light/dark icon button. A toggle: pressed = dark theme. The icon shows what a
 * click gives you (moon in light, sun in dark) and turns as it swaps.
 * `tone="deep"` for use on the evergreen panels.
 */
export default function ThemeToggle({ tone = "default", className }) {
  const { theme, toggle } = useThemeMode();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      title={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] transition-colors duration-200 ease-ls",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        tones[tone],
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={theme}
          className="flex"
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          {dark ? (
            <SunIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          ) : (
            <MoonIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
