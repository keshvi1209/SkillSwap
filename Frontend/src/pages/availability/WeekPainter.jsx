import { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { WEEKDAYS } from "../../lib/time";
import { cn } from "../../lib/cn";
import { clock, rangeLabel } from "./availabilityData";

const STEP = 30; // minutes a drag snaps to
const ROW = 20; // pixels per STEP

/** Hours shown: 6 AM to 11 PM, stretched to fit anything already set outside that. */
function visibleRange(slots) {
  const first = Math.min(6 * 60, ...slots.map((s) => Math.floor(s.start / 60) * 60));
  const last = Math.max(23 * 60, ...slots.map((s) => Math.ceil(s.end / 60) * 60));
  return [first, Math.min(last, 24 * 60)];
}

const hoursLabel = (minutes) => {
  const hours = Math.round((minutes / 60) * 10) / 10;
  return hours ? `${hours}h` : "–";
};

/**
 * The week as seven columns of time. Drag down a column to add hours (snapped
 * to half hours); each block has its own remove button. Keyboard and screen
 * reader users add hours with the form beside it, which does the same thing.
 */
export default function WeekPainter({ slots, onAdd, onRemove }) {
  const [first, last] = visibleRange(slots);
  const [drag, setDrag] = useState(null); // { day, anchor, current } in minutes
  const y = (minutes) => ((minutes - first) / STEP) * ROW;
  const height = y(last);

  const minuteAt = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const raw = first + ((event.clientY - rect.top) / ROW) * STEP;
    return Math.min(Math.max(Math.floor(raw / STEP) * STEP, first), last - STEP);
  };

  const begin = (event, day) => {
    if (event.button !== 0 || event.target.closest("[data-slot]")) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const minute = minuteAt(event);
    setDrag({ day, anchor: minute, current: minute });
  };
  const move = (event, day) => {
    if (drag?.day !== day) return;
    const minute = minuteAt(event);
    if (minute !== drag.current) setDrag({ ...drag, current: minute });
  };
  const finish = () => {
    if (!drag) return;
    onAdd([drag.day], Math.min(drag.anchor, drag.current), Math.max(drag.anchor, drag.current) + STEP);
    setDrag(null);
  };

  const preview = drag && {
    start: Math.min(drag.anchor, drag.current),
    end: Math.max(drag.anchor, drag.current) + STEP,
  };

  const hours = [];
  for (let m = first; m < last; m += 60) hours.push(m);

  return (
    <div className="overflow-hidden rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card">
      <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-ls-line">
        <span />
        {WEEKDAYS.map((day) => {
          const minutes = slots.filter((s) => s.day === day).reduce((sum, s) => sum + s.end - s.start, 0);
          return (
            <div key={day} className="border-s border-ls-line py-2.5 text-center">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">{day.slice(0, 3)}</div>
              <div className={cn("text-[14px] font-semibold tabular-nums", minutes ? "text-ls-primary" : "text-ls-ink-2/60")}>
                {hoursLabel(minutes)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] py-3">
        <div aria-hidden="true" className="relative" style={{ height }}>
          {hours.map((m) => (
            <span
              key={m}
              className="absolute end-2 -translate-y-1/2 text-[11.5px] font-medium tabular-nums text-ls-ink-2"
              style={{ top: y(m) }}
            >
              {clock(m, { short: true })}
            </span>
          ))}
        </div>

        {WEEKDAYS.map((day) => {
          const daySlots = slots.filter((s) => s.day === day);
          return (
            <div
              key={day}
              role="group"
              aria-label={`${day}: ${daySlots.length ? daySlots.map(rangeLabel).join(", ") : "not open"}`}
              onPointerDown={(e) => begin(e, day)}
              onPointerMove={(e) => move(e, day)}
              onPointerUp={finish}
              onPointerCancel={() => setDrag(null)}
              className="relative cursor-crosshair touch-none select-none border-s border-ls-line"
              style={{
                height,
                // One line per hour.
                backgroundImage: "linear-gradient(to bottom, var(--ls-line) 1px, transparent 1px)",
                backgroundSize: `100% ${ROW * 2}px`,
              }}
            >
              {daySlots.map((slot) => {
                const tall = y(slot.end) - y(slot.start) >= ROW * 2;
                return (
                  <div
                    key={`${slot.start}-${slot.end}`}
                    data-slot
                    className="group absolute inset-x-1 flex cursor-default items-start justify-between gap-1 overflow-hidden rounded-[8px] bg-ls-primary px-2 py-1 text-ls-on-primary shadow-[0_1px_2px_rgb(0_0_0/0.15)]"
                    style={{ top: y(slot.start) + 1, height: y(slot.end) - y(slot.start) - 2 }}
                  >
                    <span className={cn("min-w-0 text-[12px] font-semibold leading-tight tabular-nums", !tall && "truncate")}>
                      {clock(slot.start, { short: true })}
                      {tall ? <br /> : "–"}
                      {tall && "to "}
                      {clock(slot.end, { short: true })}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(slot)}
                      className="-me-1 flex size-5 shrink-0 items-center justify-center rounded-full opacity-80 hover:bg-white/20 hover:opacity-100 focus-visible:opacity-100"
                    >
                      <XMarkIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                      <span className="sr-only">
                        Remove {day} {rangeLabel(slot)}
                      </span>
                    </button>
                  </div>
                );
              })}

              {preview && drag.day === day && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1 rounded-[8px] border-2 border-dashed border-ls-primary bg-ls-sage/70 px-2 py-1 text-[12px] font-semibold tabular-nums text-ls-primary"
                  style={{ top: y(preview.start) + 1, height: y(preview.end) - y(preview.start) - 2 }}
                >
                  {clock(preview.start, { short: true })}–{clock(preview.end, { short: true })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
