import { cn } from "../../lib/cn";
import { formatTime } from "../../lib/time";
import { TONE, isLive, openSlotsOn, sameDay, toneOf } from "./scheduleData";

/** The week as a list of days: sessions as tickets, open times as dashed chips. Best on phones. */
export default function AgendaList({ days, events, availability, now, onSelect }) {
  return (
    <ol className="flex flex-col gap-3">
      {days.map((date) => {
        const isToday = sameDay(date, now);
        const dayEvents = events.filter((event) => sameDay(event.start, date)).sort((a, b) => a.start - b.start);
        const open = openSlotsOn(date, availability, now);
        const isEmpty = dayEvents.length === 0 && open.length === 0;
        return (
          <li
            key={date.toISOString()}
            className={cn(
              "grid grid-cols-[56px_minmax(0,1fr)] gap-4 rounded-ls-card border bg-ls-card p-4",
              isToday ? "border-ls-primary shadow-ls-card" : "border-ls-line",
            )}
          >
            <h3 className="flex flex-col items-center text-center">
              <span className={cn("text-[12px] font-semibold uppercase tracking-[0.08em]", isToday ? "text-ls-primary" : "text-ls-ink-2")}>
                {isToday ? "Today" : date.toLocaleDateString(undefined, { weekday: "short" })}
              </span>
              <span className="font-display text-[26px] font-semibold leading-tight tabular-nums text-ls-ink">
                {date.getDate()}
                <span className="sr-only"> {date.toLocaleDateString(undefined, { month: "long" })}</span>
              </span>
            </h3>
            <div className="flex min-w-0 flex-col gap-2 self-center">
              {dayEvents.map((event) => {
                const tone = toneOf(event);
                const live = isLive(event, now);
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onSelect(event)}
                    className={cn(
                      "flex flex-col rounded-[10px] px-3.5 py-2.5 text-start transition-colors",
                      tone.block,
                      event.end < now && "opacity-60",
                      live && "ring-[3px] ring-ls-highlight",
                    )}
                  >
                    <span className={cn("text-[12.5px] font-semibold tabular-nums", tone.text)}>
                      {formatTime(event.start)} – {formatTime(event.end)} · {live ? (now < event.start ? "Starting soon" : "Happening now") : tone.label}
                    </span>
                    <span className={cn("text-[15px] font-semibold", tone.text)}>{event.skill}</span>
                    {event.other.name && (
                      <span className={cn("truncate text-[13px] opacity-85", tone.text)}>with {event.other.name}</span>
                    )}
                  </button>
                );
              })}
              {open.length > 0 && (
                <div>
                  <p className="sr-only">Open times:</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {open.map((slot) => (
                      <li key={slot.id} className={cn("rounded-[6px] px-2 py-1 text-[13px] font-medium tabular-nums", TONE.open.block, TONE.open.text)}>
                        {slot.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {isEmpty && <p className="text-[14px] text-ls-ink-2/80">Nothing planned</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
