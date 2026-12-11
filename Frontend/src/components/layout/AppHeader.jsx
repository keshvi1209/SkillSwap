import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  InboxIcon,
  MagnifyingGlassIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { MobileNavToggle } from "@astryxdesign/core/MobileNav";
import { cn } from "../../lib/cn";

// The rail's width (px): on wide screens the side panel sits over the header's start.
const RAIL = 84;

const newItems = [
  { label: "A skill you can teach", icon: PlusIcon, href: "/app?add=teach" },
  { label: "Something to learn", icon: PlusIcon, href: "/app?add=learn" },
  { label: "Your open times", icon: CalendarDaysIcon, href: "/availability" },
];

const isTyping = (target) =>
  target.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']");

/** Calls `onSlash` when "/" is pressed outside a text field. */
function useSlashKey(onSlash) {
  const ref = useRef(onSlash);
  useEffect(() => {
    ref.current = onSlash;
  });
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      event.preventDefault();
      ref.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

/**
 * Search skills or people. Shows the term you last searched while you're on
 * its results; Enter opens Discover filtered by it, Escape steps out.
 */
function SearchField({ inputRef, autoFocus, onDone, className }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const current = pathname === "/" ? (new URLSearchParams(search).get("q") ?? "") : "";
  const [query, setQuery] = useState(current);

  // Follow the address: a new search, or leaving the results, resets the field.
  useEffect(() => setQuery(current), [current]);

  const submit = (event) => {
    event.preventDefault();
    const term = query.trim();
    inputRef.current?.blur();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : "/");
    onDone?.();
  };

  return (
    <form role="search" onSubmit={submit} className={cn("relative flex items-center", className)}>
      <MagnifyingGlassIcon
        aria-hidden="true"
        className="pointer-events-none absolute start-3.5 size-5 text-ls-ink-2"
        strokeWidth={1.75}
      />
      <label htmlFor="header-search" className="sr-only">
        Search skills or people
      </label>
      <input
        ref={inputRef}
        id="header-search"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        // Only set when the phone's search button opened the field, so focusing it is expected.
        autoFocus={autoFocus}
        aria-keyshortcuts="/"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          setQuery(current);
          inputRef.current?.blur();
          onDone?.();
        }}
        placeholder="Search skills or people"
        className="peer h-11 w-full rounded-full border border-ls-line bg-ls-card ps-11 pe-12 text-[15px] text-ls-ink shadow-ls-card outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ls-ink-2/80 hover:border-ls-ink-2/40 focus:border-ls-primary focus:ring-4 focus:ring-ls-primary/15 [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd
        aria-hidden="true"
        // No "/" key on touch screens, and no need for the hint once you're typing.
        className="pointer-events-none absolute end-3 flex size-6 items-center justify-center rounded-[6px] border border-ls-line font-sans text-[12px] text-ls-ink-2 peer-focus:hidden [@media(hover:none)]:hidden"
      >
        /
      </kbd>
    </form>
  );
}

/** "+ New": add a skill to teach or learn, or set your open times. */
function NewMenu({ compact }) {
  return (
    <DropdownMenu
      alignment="end"
      menuWidth={240}
      items={newItems}
      renderTrigger={(props) => (
        <button
          type="button"
          aria-label={compact ? "Create new" : undefined}
          className={cn(
            "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-ls-primary font-semibold text-ls-on-primary transition-colors hover:bg-ls-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ls-primary",
            compact ? "size-10" : "h-11 ps-4 pe-5 text-[15px]",
          )}
          {...props}
        >
          <PlusIcon aria-hidden="true" className="size-5" strokeWidth={2.25} />
          {!compact && "New"}
        </button>
      )}
    />
  );
}

/** Wide screens: search and "+ New" in a bar over the page, beside the rail. */
function WideHeader() {
  const inputRef = useRef(null);
  useSlashKey(() => inputRef.current?.focus());

  return (
    <div
      style={{ paddingInlineStart: RAIL }}
      // 64px including the border: the chat page sizes itself to the screen minus 4rem.
      className="h-16 border-b border-ls-line bg-[var(--color-background-surface)]"
    >
      <div className="mx-auto flex h-full w-full max-w-[1600px] items-center gap-4 px-8 lg:px-12">
        <SearchField inputRef={inputRef} className="w-full max-w-[560px]" />
        <div className="ms-auto">
          <NewMenu />
        </div>
      </div>
    </div>
  );
}

const iconButton =
  "relative flex size-10 shrink-0 items-center justify-center rounded-full text-ls-ink transition-colors hover:bg-ls-mist focus-visible:outline-2 focus-visible:outline-ls-primary";

/**
 * Phones: menu, brand, then search, "+ New" and requests. Search opens a field
 * across the whole bar, with a back button to close it.
 */
function PhoneHeader({ pending }) {
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);
  const searchButtonRef = useRef(null);
  useSlashKey(() => setIsSearching(true));

  const close = () => {
    setIsSearching(false);
    // Put focus back where it came from once the button is back.
    requestAnimationFrame(() => searchButtonRef.current?.focus());
  };

  return (
    <div className="flex h-14 items-center gap-1 border-b border-ls-line bg-[var(--color-background-surface)] px-2 text-ls-ink">
      {isSearching ? (
        <>
          <button type="button" onClick={close} aria-label="Close search" className={iconButton}>
            <ArrowLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
          </button>
          <SearchField inputRef={inputRef} autoFocus onDone={() => setIsSearching(false)} className="min-w-0 flex-1" />
        </>
      ) : (
        <>
          <MobileNavToggle className="!text-ls-ink" label="Open menu" />
          <Link to="/" className="flex min-w-0 items-center gap-2 rounded-[8px] px-1">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-ls-primary text-ls-on-primary">
              <ArrowsRightLeftIcon aria-hidden="true" className="size-[18px]" strokeWidth={2} />
            </span>
            <span className="truncate font-display text-[17px] font-semibold tracking-[-0.02em]">SkillSwap</span>
          </Link>
          <button
            ref={searchButtonRef}
            type="button"
            onClick={() => setIsSearching(true)}
            aria-label="Search"
            className={cn(iconButton, "ms-auto")}
          >
            <MagnifyingGlassIcon aria-hidden="true" className="size-6" strokeWidth={1.75} />
          </button>
          <Link to="/requests" className={iconButton}>
            <InboxIcon aria-hidden="true" className="size-6" strokeWidth={1.75} />
            <span className="sr-only">{pending ? `Requests, ${pending} waiting` : "Requests"}</span>
            {pending > 0 && (
              <span
                aria-hidden="true"
                className="absolute end-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ls-highlight px-1 text-[11px] font-bold text-ls-on-highlight"
              >
                {pending}
              </span>
            )}
          </Link>
          <span className="ms-1">
            <NewMenu compact />
          </span>
        </>
      )}
    </div>
  );
}

/** The bar along the top of every signed-in page. */
export default function AppHeader({ isMobile, pending }) {
  return isMobile ? <PhoneHeader pending={pending} /> : <WideHeader />;
}
