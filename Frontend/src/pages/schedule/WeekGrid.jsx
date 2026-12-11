import { cn } from "../../lib/cn";
import { formatTime } from "../../lib/time";
import { TONE, isLive, layoutDay, minutesIntoDay, openSlotsOn, sameDay, toneOf } from "./scheduleData";

const HOUR_PX = 56;

const hourLabel = (hour) =>
  new Date(2000, 0, 1, hour).toLocaleTimeString(undefined, { hour: "numeric" });

/**
 * Monday to Sunday on a time grid. Open times sit behind as dashed blocks;
 * sessions sit on top, side by side when they overlap. Today's column is
 * tinted and carries a line at the current time.
 */
export default function WeekGrid({ days, events, availability, range, now, onSelect }) {
  const [firstHour, lastHour] = range;
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const height = hours.length * HOUR_PX;
  const y = (minutes) => ((minutes - firstHour * 60) / 60) * HOUR_PX;

  return (
    <div className="overflow-x-auto rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card">
      <div className="min-w-[760px]">
        {/* Day headings */}
        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-ls-line">
          <span aria-hidden="true" />
          {days.map((date) => {
            const isToday = sameDay(date, now);
            return (
              <div key={date.toISOString()} className="flex flex-col items-center gap-1 py-3">
                <span className={cn("text-[12px] font-semibold uppercase tracking-[0.08em]", isToday ? "text-ls-primary" : "text-ls-ink-2")}>
                  {date.toLocaleDateString(undefined, { weekday: "short" })}
                </span>
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full font-display text-[18px] font-semibold tabular-nums",
                    isToday ? "bg-ls-primary text-ls-on-primary" : "text-ls-ink",
                  )}
                >
                  {date.getDate()}
                </span>
              </div>
            );
          })}
        </div>

        {/* Hours and columns */}
        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))]">
          <div aria-hidden="true" className="relative" style={{ height }}>
            {hours.map((hour, i) => (
              <span
                key={hour}
                className="absolute end-2 -translate-y-1/2 text-[11.5px] tabular-nums text-ls-ink-2"
                style={{ top: i * HOUR_PX }}
              >
                {i === 0 ? "" : hourLabel(hour)}
              </span>
            ))}
          </div>

          {days.map((date) => {
            const isToday = sameDay(date, now);
            const dayEvents = layoutDay(events.filter((event) => sameDay(event.start, date)));
            const open = openSlotsOn(date, availability, now);
            const label = date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
            return (
              <section
                key={date.toISOString()}
                aria-label={label}
                className={cn("relative border-s border-ls-line", isToday && "bg-ls-sage/40")}
                style={{ height }}
              >
                {/* Hour lines */}
                {hours.slice(1).map((hour, i) => (
                  <span
                    key={hour}
                    aria-hidden="true"
                    className="absolute inset-x-0 border-t border-ls-line/70"
                    style={{ top: (i + 1) * HOUR_PX }}
                  />
                ))}

                {open.length > 0 && (
                  <ul aria-label="Open times">
                    {open.map((slot) => (
                      <li
                        key={slot.id}
                        className={cn("absolute inset-x-1 rounded-[6px] px-2 py-1", TONE.open.block)}
                        style={{ top: y(slot.start) + 1, height: Math.max(y(slot.end) - y(slot.start) - 2, 18) }}
                      >
                        <span className={cn("text-[11.5px] font-medium", TONE.open.text)}>Open · {slot.label}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {dayEvents.length > 0 && (
                  <ul aria-label="Sessions">
                    {dayEvents.map((event) => {
                      const tone = toneOf(event);
                      const top = y(minutesIntoDay(event.start));
                      const endMinutes = sameDay(event.start, event.end) ? minutesIntoDay(event.end) : 24 * 60;
                      const blockHeight = Math.max(y(endMinutes) - top - 2, 26);
                      const width = 100 / event.lanes;
                      const isPast = event.end < now;
                      const live = isLive(event, now);
                      return (
                        <li
                          key={event.id}
                          className="absolute px-0.5"
                          style={{ top: top + 1, height: blockHeight, left: `${event.lane * width}%`, width: `${width}%` }}
                        >
                          <button
                            type="button"
                            onClick={() => onSelect(event)}
                            className={cn(
                              "flex size-full flex-col overflow-hidden rounded-[8px] px-2 py-1.5 text-start shadow-sm transition-colors",
                              tone.block,
                              isPast && "opacity-60",
                              live && "ring-[3px] ring-ls-highlight",
                            )}
                          >
                            <span className={cn("text-[11.5px] font-semibold tabular-nums", tone.text)}>
                              {formatTime(event.start)}
                              <span className="sr-only">
                                {" "}
                                · {tone.label}
                                {live && (now < event.start ? " · starting soon" : " · happening now")}
                              </span>
                            </span>
                            <span className={cn("truncate text-[13px] font-semibold leading-tight", tone.text)}>{event.skill}</span>
                            {blockHeight > 56 && event.other.name && (
                              <span className={cn("truncate text-[12px] opacity-85", tone.text)}>with {event.other.name}</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {isToday && minutesIntoDay(now) >= firstHour * 60 && minutesIntoDay(now) <= lastHour * 60 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-ls-primary before:absolute before:-start-1 before:-top-[3px] before:size-2 before:rounded-full before:bg-ls-primary"
                    style={{ top: y(minutesIntoDay(now)) }}
                  />
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
