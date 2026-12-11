import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  AdjustmentsHorizontalIcon,
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  ChevronUpDownIcon,
  ClockIcon,
  HomeIcon,
  InboxIcon,
  MoonIcon,
  Squares2X2Icon,
  SunIcon,
  UserCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  AdjustmentsHorizontalIcon as AdjustmentsSolid,
  CalendarDaysIcon as CalendarDaysSolid,
  ChatBubbleLeftRightIcon as ChatSolid,
  ClockIcon as ClockSolid,
  HomeIcon as HomeSolid,
  InboxIcon as InboxSolid,
  Squares2X2Icon as SquaresSolid,
  UserCircleIcon as UserSolid,
} from "@heroicons/react/24/solid";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { cn } from "../../lib/cn";
import { displayName } from "../../lib/format";
import { useThemeMode } from "../../lib/themeMode";

// Rail width when collapsed and panel width when open (px). The page is laid out
// against the rail; the open panel floats over it.
const RAIL = 84;
const OPEN_DELAY = 90;
const CLOSE_DELAY = 140;

const groups = [
  [{ label: "Discover", href: "/", icon: HomeIcon, activeIcon: HomeSolid }],
  [
    { label: "Requests", href: "/requests", icon: InboxIcon, activeIcon: InboxSolid, count: "pending", alert: true },
    { label: "Messages", href: "/chat", icon: ChatBubbleLeftRightIcon, activeIcon: ChatSolid },
    { label: "Schedule", href: "/schedule", icon: CalendarDaysIcon, activeIcon: CalendarDaysSolid },
    { label: "Sessions", href: "/sessions", icon: ClockIcon, activeIcon: ClockSolid, count: "upcoming" },
  ],
  [
    { label: "My skills", href: "/app", icon: Squares2X2Icon, activeIcon: SquaresSolid, count: "skills" },
    { label: "Availability", href: "/availability", icon: AdjustmentsHorizontalIcon, activeIcon: AdjustmentsSolid },
    { label: "Profile", href: "/profile", icon: UserCircleIcon, activeIcon: UserSolid },
  ],
];

const countLabel = { pending: "waiting", upcoming: "upcoming", skills: "added" };

const initials = (name) =>
  displayName(name)
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

/* Shared pieces of a row: a fixed icon cell the width of the rail, then the label. */
const rowBase =
  "group/row relative flex h-12 w-full items-center rounded-[12px] text-start outline-none focus-visible:ring-2 focus-visible:ring-ls-primary";
const iconCell = "relative flex w-[60px] shrink-0 justify-center";
const labelText = (isOpen) =>
  cn(
    "min-w-0 flex-1 truncate font-display text-[17px] font-semibold tracking-[-0.01em] transition-[opacity,transform] duration-200 ease-ls",
    isOpen ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
  );

function IconTile({ isActive, children }) {
  return (
    <span
      className={cn(
        "flex size-11 items-center justify-center rounded-[12px] transition-colors duration-200",
        isActive ? "bg-ls-sage text-ls-primary shadow-ls-card" : "text-ls-ink-2 group-hover/row:text-ls-ink",
      )}
    >
      {children}
    </span>
  );
}

function NavItem({ item, count, isOpen }) {
  return (
    <li>
      <NavLink to={item.href} end={item.href === "/"} className={rowBase}>
        {({ isActive }) => {
          const ItemIcon = isActive ? item.activeIcon : item.icon;
          return (
            <>
              <span className={iconCell}>
                <IconTile isActive={isActive}>
                  <ItemIcon aria-hidden="true" className="size-[22px]" strokeWidth={1.75} />
                </IconTile>
                {/* Closed, only what needs you shows on the icon. */}
                {item.alert && count > 0 && !isOpen && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 end-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ls-highlight px-1 text-[11px] font-bold text-ls-on-highlight ring-2 ring-[var(--color-background-surface)]"
                  >
                    {count}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  labelText(isOpen),
                  isActive ? "text-ls-ink" : "text-ls-ink-2 group-hover/row:text-ls-ink",
                  isOpen && "group-hover/row:translate-x-1",
                )}
              >
                {item.label}
              </span>
              {count > 0 && (
                <span
                  className={cn(
                    "me-3 min-w-6 rounded-full px-1.5 text-center text-[12px] font-semibold leading-5 tabular-nums transition-opacity duration-200",
                    item.alert ? "bg-ls-highlight text-ls-on-highlight" : "bg-ls-mist text-ls-ink-2",
                    isOpen ? "opacity-100" : "opacity-0",
                  )}
                >
                  {count}
                  <span className="sr-only"> {countLabel[item.count]}</span>
                </span>
              )}
            </>
          );
        }}
      </NavLink>
    </li>
  );
}

/** Dark theme on/off: an icon on the rail, a labelled switch when open. */
function ThemeRow({ isOpen }) {
  const { theme, toggle } = useThemeMode();
  const dark = theme === "dark";
  const Icon = dark ? SunIcon : MoonIcon;
  return (
    <button type="button" role="switch" aria-checked={dark} onClick={toggle} className={rowBase}>
      <span className={iconCell}>
        <IconTile isActive={false}>
          <Icon aria-hidden="true" className="size-[22px]" strokeWidth={1.75} />
        </IconTile>
      </span>
      <span className={cn(labelText(isOpen), "text-ls-ink-2 group-hover/row:text-ls-ink")}>Dark theme</span>
      <span
        aria-hidden="true"
        className={cn(
          "relative me-3 h-5 w-9 shrink-0 rounded-full transition-[background-color,opacity] duration-200",
          dark ? "bg-ls-primary" : "bg-ls-ink-2/30",
          isOpen ? "opacity-100" : "opacity-0",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-ls-card shadow-sm transition-[inset-inline-start] duration-200",
            dark ? "start-[18px]" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}

function AccountMenu({ user, items, isOpen, onOpenChange }) {
  return (
    <DropdownMenu
      placement="above"
      menuWidth={248}
      items={items}
      onOpenChange={onOpenChange}
      renderTrigger={(props) => (
        <button type="button" aria-label="Account menu" className={rowBase} {...props}>
          <span className={iconCell}>
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-ls-primary text-[13.5px] font-semibold text-ls-on-primary"
            >
              {initials(user?.name)}
            </span>
          </span>
          <span className={cn("flex min-w-0 flex-1 flex-col transition-opacity duration-200", isOpen ? "opacity-100" : "opacity-0")}>
            <span className="truncate text-[15px] font-semibold text-ls-ink">{displayName(user?.name)}</span>
            <span className="truncate text-[12.5px] text-ls-ink-2">{user?.email}</span>
          </span>
          <ChevronUpDownIcon
            aria-hidden="true"
            className={cn("me-3 size-4 shrink-0 text-ls-ink-2 transition-opacity", isOpen ? "opacity-100" : "opacity-0")}
          />
        </button>
      )}
    />
  );
}

/** Everything in the panel, drawn for the rail (closed) or open: logo and links from the top, theme and account at the foot. */
function PanelContent({ user, summary, accountItems, isOpen, onClose, onHold }) {
  return (
    <div className="flex h-full min-h-0 flex-col px-3 pb-3">
      {/* As tall as the page header, so the logo lines up with its search and "New". */}
      <div className="flex h-16 shrink-0 items-center">
        <Link to="/" aria-label="SkillSwap, Discover" className="flex w-[60px] shrink-0 justify-center rounded-[12px]">
          <span className="flex size-10 items-center justify-center rounded-[12px] bg-ls-primary text-ls-on-primary">
            <ArrowsRightLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
          </span>
        </Link>
        <span
          aria-hidden="true"
          className={cn(
            "flex-1 font-display text-[21px] font-semibold tracking-[-0.02em] text-ls-ink transition-opacity duration-200",
            isOpen ? "opacity-100" : "opacity-0",
          )}
        >
          SkillSwap
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-9 items-center justify-center rounded-full text-ls-ink-2 hover:bg-ls-mist hover:text-ls-ink"
          >
            <XMarkIcon aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>

      {/* The links start right under the logo; theme and account stay at the foot. */}
      <nav aria-label="Main" className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3">
        {groups.map((items, i) => (
          <ul key={items[0].href} className={cn("flex flex-col gap-1", i > 0 && "mt-4 border-t border-ls-line/70 pt-4")}>
            {items.map((item) => (
              <NavItem key={item.href} item={item} count={item.count ? summary[item.count] : 0} isOpen={isOpen} />
            ))}
          </ul>
        ))}
      </nav>
      <div className="flex flex-col gap-1 border-t border-ls-line/70 pt-3">
        <ThemeRow isOpen={isOpen} />
        <AccountMenu user={user} items={accountItems} isOpen={isOpen} onOpenChange={(open) => onHold("account", open)} />
      </div>
    </div>
  );
}

/**
 * The signed-in app's navigation. On wide screens: a slim rail of icons in the
 * page's own colour that opens over the page on hover (or keyboard focus),
 * labels sliding in over a soft fade, and closes when you move away. In the
 * phone drawer (`onClose` given) it is always open.
 */
export default function AppSidebar({ user, summary, accountItems, onClose }) {
  const [isHovered, setIsHovered] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  const [holds, setHolds] = useState({}); // an open account menu keeps it open
  const timer = useRef(null);
  const panelRef = useRef(null);
  const { pathname } = useLocation();

  const onHold = useCallback((key, value) => {
    setHolds((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
  }, []);

  const hover = (value) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsHovered(value), value ? OPEN_DELAY : CLOSE_DELAY);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // Going to a page closes it, like picking from a menu.
  useEffect(() => {
    setIsHovered(false);
    setHasKeyboardFocus(false);
  }, [pathname]);

  if (onClose) {
    return (
      <div className="h-full w-full bg-[var(--color-background-surface)]">
        <PanelContent user={user} summary={summary} accountItems={accountItems} isOpen onClose={onClose} onHold={onHold} />
      </div>
    );
  }

  const isOpen = isHovered || hasKeyboardFocus || Object.values(holds).some(Boolean);

  return (
    <>
      {/* Holds the rail's width in the page layout; the panel itself is fixed. */}
      <div aria-hidden="true" style={{ width: RAIL }} className="h-full shrink-0" />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-0 z-30 transition-opacity duration-300 ease-ls",
          "bg-[linear-gradient(to_right,var(--color-background-surface)_0px,var(--color-background-surface)_290px,color-mix(in_oklab,var(--color-background-surface)_55%,transparent)_360px,color-mix(in_oklab,var(--color-background-surface)_18%,transparent)_600px,transparent_55%)]",
          isOpen ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        onMouseEnter={() => hover(true)}
        onMouseLeave={() => hover(false)}
        onFocus={(event) => {
          if (event.target.matches?.(":focus-visible")) setHasKeyboardFocus(true);
        }}
        onBlur={(event) => {
          if (!panelRef.current?.contains(event.relatedTarget)) setHasKeyboardFocus(false);
        }}
        style={{ width: isOpen ? 290 : RAIL }}
        // Closed, the edge line meets the header's bottom line and frames the page. Open, it
        // fades out so the panel runs straight into the fade over the page.
        className={cn(
          "fixed inset-y-0 start-0 z-40 overflow-hidden border-e bg-[var(--color-background-surface)] transition-[width,border-color] duration-300 ease-ls",
          isOpen ? "border-transparent" : "border-ls-line",
        )}
      >
        <div className="h-full w-[290px]">
          <PanelContent user={user} summary={summary} accountItems={accountItems} isOpen={isOpen} onHold={onHold} />
        </div>
      </div>
    </>
  );
}
