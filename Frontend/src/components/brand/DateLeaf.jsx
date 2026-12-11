import { cn } from "../../lib/cn";

/**
 * A small tear-off calendar leaf: weekday, day number, month. `isActive` fills
 * it with the primary colour; `isMuted` greys it out for things already done.
 * Without a date it shows the first three letters of `fallbackDay`.
 */
export default function DateLeaf({ date, fallbackDay, isActive = false, isMuted = false, className, ...rest }) {
  return (
    <span
      {...rest}
      className={cn(
        "flex w-14 shrink-0 flex-col items-center rounded-[8px] py-1.5 text-center",
        isActive ? "bg-ls-primary text-ls-on-primary" : isMuted ? "bg-ls-mist text-ls-ink-2" : "bg-ls-sage text-ls-primary",
        className,
      )}
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
        {date ? date.toLocaleDateString(undefined, { weekday: "short" }) : fallbackDay?.slice(0, 3)}
      </span>
      <span className="font-display text-[22px] font-semibold leading-none tabular-nums">{date ? date.getDate() : "–"}</span>
      <span className="mt-0.5 text-[11px] font-medium">{date ? date.toLocaleDateString(undefined, { month: "short" }) : ""}</span>
    </span>
  );
}
