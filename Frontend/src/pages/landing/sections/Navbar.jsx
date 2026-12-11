import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used as <motion.div>; the lint config has no JSX member tracking
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  Bars3Icon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { AnimatedBackground } from "../../../components/motion-primitives/animated-background";
import { cn } from "../../../lib/cn";
import { navLinks } from "../content";
import { ButtonLink, Container } from "../ui";

const EASE = [0.22, 1, 0.36, 1];

/** Mark + wordmark. The mark is the app's existing "two arrows trading places". */
export function Logo({ className }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2.5 rounded-ls-control", className)}>
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-ls-primary text-ls-on-primary">
        <ArrowsRightLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
      </span>
      <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ls-ink">SkillSwap</span>
    </Link>
  );
}

/**
 * Light/dark switch. A toggle button: pressed = dark theme. The icon shows what a
 * click gives you (moon in light, sun in dark) and turns as it swaps.
 */
function ThemeSwitch({ theme, onToggle }) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      title={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex size-9 items-center justify-center overflow-hidden rounded-[10px] sm:size-10 text-ls-ink-2 transition-colors duration-200 ease-ls hover:bg-ls-mist hover:text-ls-ink"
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

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const sheetRef = useRef(null);
  const menuButtonRef = useRef(null);
  // When a menu link is chosen, focus should follow the link, not jump back to the button.
  const closedByLink = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the phone menu is open: lock page scroll, make the page behind it inert,
  // close on Escape or when the window widens to the desktop layout.
  useEffect(() => {
    if (!open) return undefined;

    const header = headerRef.current;
    const siblings = [...(header?.parentElement?.children ?? [])].filter((el) => el !== header);
    siblings.forEach((el) => el.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    const onWiden = (event) => event.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWiden);
    sheetRef.current?.querySelector("a")?.focus();

    const menuButton = menuButtonRef.current;
    return () => {
      siblings.forEach((el) => el.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWiden);
      if (!closedByLink.current) menuButton?.focus();
      closedByLink.current = false;
    };
  }, [open]);

  const closeFromLink = () => {
    closedByLink.current = true;
    setOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300 ease-ls",
        scrolled || open ? "border-ls-line bg-ls-bg" : "border-transparent bg-ls-bg/0",
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-3 sm:gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            <AnimatedBackground
              enableHover
              className="rounded-[10px] bg-ls-sage"
              transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
            >
              {navLinks.map((link) => (
                <li key={link.id} data-id={link.id}>
                  <a
                    href={link.href}
                    className="block rounded-[10px] px-3.5 py-2 text-[15px] font-medium text-ls-ink-2 transition-colors duration-200 hover:text-ls-ink focus-visible:text-ls-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </AnimatedBackground>
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeSwitch theme={theme} onToggle={onToggleTheme} />
          {/* Wrapped, because ButtonLink sets its own display (cn doesn't merge conflicting classes). */}
          <div className="hidden lg:block">
            <ButtonLink to="/login" variant="ghost" size="sm">
              Sign in
            </ButtonLink>
          </div>
          <ButtonLink to="/signup" size="sm">
            Get started
          </ButtonLink>
          <button
            ref={menuButtonRef}
            type="button"
            className="-me-2 inline-flex size-11 items-center justify-center rounded-ls-control text-ls-ink transition-colors hover:bg-ls-mist lg:hidden"
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <XMarkIcon aria-hidden="true" className="size-6" />
            ) : (
              <Bars3Icon aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.div
            id="landing-menu"
            ref={sheetRef}
            className="fixed inset-x-0 bottom-0 top-[73px] z-40 overflow-y-auto bg-ls-bg lg:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <Container className="flex min-h-full flex-col gap-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-4">
              <nav aria-label="Main">
                <ul className="flex flex-col">
                  {navLinks.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        onClick={closeFromLink}
                        className="flex items-center justify-between border-b border-ls-line py-4 font-display text-[26px] font-semibold tracking-[-0.02em] text-ls-ink"
                      >
                        {link.label}
                        <ArrowRightIcon aria-hidden="true" className="size-5 text-ls-ink-2" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto flex flex-col gap-3">
                <ButtonLink to="/signup" size="lg">
                  Create your free account
                </ButtonLink>
                <ButtonLink to="/login" variant="secondary" size="lg">
                  Sign in
                </ButtonLink>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
