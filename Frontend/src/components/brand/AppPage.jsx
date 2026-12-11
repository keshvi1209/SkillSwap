import { Link } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";

/** Content column for a redesigned signed-in page: up to 1600px wide, with 20 / 32 / 48px gutters. */
export function AppPage({ className, children }) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[1600px] flex-col gap-12 px-5 py-8 sm:px-8 lg:gap-14 lg:px-12 lg:py-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A page's opening: optional back link, a small eyebrow, the h1 in the display
 * face and a sentence under it. `actions` sit to the right on wide screens.
 */
export function PageIntro({ eyebrow, title, back, actions, children }) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {back && (
          <Link
            to={back.to}
            className="group mb-5 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-ls-ink-2 hover:text-ls-ink"
          >
            <ArrowLeftIcon aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
            {back.label}
          </Link>
        )}
        {eyebrow && <div className="text-[14px] font-medium text-ls-ink-2">{eyebrow}</div>}
        <h1 className="mt-2 font-display text-[clamp(2.25rem,2vw+1.5rem,3.5rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ls-ink">
          {title}
        </h1>
        {children && (
          <div className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-ls-ink-2 sm:text-[18px]">{children}</div>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A section's title row: h2, an optional line under it, and an optional link or control on the right. */
export function SectionHeading({ id, title, description, action, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <div className="flex items-center gap-3">
          <h2 id={id} className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ls-ink">
            {title}
          </h2>
          {children}
        </div>
        {description && <p className="mt-1 text-[15px] text-ls-ink-2">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** "Label →" link used in section headings. */
export function ArrowLink({ to, children, className }) {
  return (
    <Link to={to} className={cn("group inline-flex items-center gap-1 text-[14.5px] font-semibold text-ls-primary", className)}>
      {children}
      <ArrowRightIcon aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
    </Link>
  );
}

/** Round initials badge, used wherever a person appears. `tone="card"` for use on a sage surface. */
export function Initials({ name, size = "md", tone = "sage", className }) {
  const letters = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-ls-primary",
        tone === "card" ? "bg-ls-card" : "bg-ls-sage",
        size === "sm" && "size-9 text-[13px]",
        size === "md" && "size-11 text-[15px]",
        size === "lg" && "size-14 text-[19px]",
        className,
      )}
    >
      {letters}
    </span>
  );
}
