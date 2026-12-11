import { cn } from "../../lib/cn";
import { formatTime } from "../../lib/time";
import { addDays, openSlotsOn, sameDay, startOfWeek, toneOf } from "./scheduleData";

const SHOWN = 3;
const WEEKDAY_HEADS = Array.from({ length: 7 }, (_, i) =>
  new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "short" }),
); // 1 Jan 2024 was a Monday.

/**
 * The month as six weeks of day cells. Each day lists its sessions (up to
 * three, then "+N") and how many open times it has; the date opens that week.
 */
export default function MonthGrid({ month, events, availability, now, onSelect, onOpenDay }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  return (
    <div className="overflow-hidden rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card">
      <div aria-hidden="true" className="grid grid-cols-7 border-b border-ls-line">
        {WEEKDAY_HEADS.map((day) => (
          <span key={day} className="py-2.5 text-center text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">
            {day}
          </span>
        ))}
      </div>
      <ol className="grid grid-cols-7">
        {cells.map((date, i) => {
          const inMonth = date.getMonth() === month.getMonth();
          const isToday = sameDay(date, now);
          const dayEvents = events.filter((event) => sameDay(event.start, date)).sort((a, b) => a.start - b.start);
          const open = inMonth ? openSlotsOn(date, availability, now).length : 0;
          return (
            <li
              key={date.toISOString()}
              className={cn(
                "flex min-h-[64px] flex-col gap-1 border-ls-line p-1 sm:min-h-[118px] sm:p-1.5",
                i % 7 !== 0 && "border-s",
                i >= 7 && "border-t",
                !inMonth && "bg-ls-mist/60",
                isToday && "bg-ls-sage/40",
              )}
            >
              <button
                type="button"
                onClick={() => onOpenDay(date)}
                className={cn(
                  "flex size-8 items-center justify-center self-start rounded-full text-[14px] font-semibold tabular-nums transition-colors",
                  isToday ? "bg-ls-primary text-ls-on-primary" : inMonth ? "text-ls-ink hover:bg-ls-mist" : "text-ls-ink-2/70 hover:bg-ls-mist",
                )}
              >
                {date.getDate()}
                <span className="sr-only">
                  {" "}
                  {date.toLocaleDateString(undefined, { month: "long" })}, open this week
                </span>
              </button>
              {/* Phones: too narrow for titles, so one dot per session; the date opens the week. */}
              {dayEvents.length > 0 && (
                <span aria-hidden="true" className="flex flex-wrap gap-1 px-1.5 sm:hidden">
                  {dayEvents.map((event) => (
                    <span
                      key={event.id}
                      className={cn("size-2 rounded-full", event.teaching ? "bg-ls-primary" : "border-2 border-ls-primary")}
                    />
                  ))}
                </span>
              )}
              {dayEvents.slice(0, SHOWN).map((event) => {
                const tone = toneOf(event);
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onSelect(event)}
                    className={cn(
                      "hidden w-full items-center gap-1 truncate rounded-[6px] px-1.5 py-1 text-start text-[12px] font-semibold transition-colors sm:flex",
                      tone.block,
                      tone.text,
                      event.end < now && "opacity-60",
                    )}
                  >
                    <span className="shrink-0 tabular-nums opacity-80">{formatTime(event.start)}</span>
                    <span className="truncate">{event.skill}</span>
                    <span className="sr-only">, {tone.label}</span>
                  </button>
                );
              })}
              {dayEvents.length > SHOWN && (
                <button
                  type="button"
                  onClick={() => onOpenDay(date)}
                  className="hidden self-start px-1.5 text-[12px] font-semibold text-ls-primary hover:underline sm:block"
                >
                  +{dayEvents.length - SHOWN} more
                </button>
              )}
              {open > 0 && (
                <span className="mt-auto hidden px-1.5 text-[11.5px] text-ls-ink-2 sm:block">
                  {open} open {open === 1 ? "time" : "times"}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
