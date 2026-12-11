import { useId, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import BrandButton from "../../components/brand/BrandButton";
import { WEEKDAYS } from "../../lib/time";
import { cn } from "../../lib/cn";
import { PRESETS, TIME_OPTIONS, WEEKDAY_SET, WEEKEND_SET, clock } from "./availabilityData";

const SHORTCUTS = [
  { label: "Weekdays", days: WEEKDAY_SET },
  { label: "Weekends", days: WEEKEND_SET },
  { label: "Every day", days: WEEKDAYS },
];

const selectClass =
  "mt-2 block h-11 w-full rounded-[10px] border border-ls-line bg-ls-card px-3 text-[15px] tabular-nums text-ls-ink focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary";

const sameSet = (a, b) => a.length === b.length && a.every((d) => b.includes(d));

/**
 * Add the same hours to several days at once: a preset, or days plus a From
 * and To. Merges with whatever is already there, like dragging on the week.
 */
export default function AddHours({ onAdd }) {
  const id = useId();
  const [days, setDays] = useState(WEEKDAY_SET);
  const [start, setStart] = useState(18 * 60);
  const [end, setEnd] = useState(20 * 60);
  const [error, setError] = useState("");

  const toggle = (day) => {
    setError("");
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : WEEKDAYS.filter((d) => prev.includes(d) || d === day)));
  };

  const submit = (event) => {
    event.preventDefault();
    if (days.length === 0) return setError("Pick at least one day.");
    if (end <= start) return setError("The end time has to be after the start.");
    setError("");
    onAdd(days, start, end);
  };

  return (
    <section aria-labelledby={`${id}-heading`} className="rounded-ls-panel border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6">
      <h2 id={`${id}-heading`} className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
        Add hours
      </h2>

      <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">Quick add</p>
      <ul className="mt-2 flex flex-col gap-2">
        {PRESETS.map((preset) => (
          <li key={preset.id}>
            <button
              type="button"
              onClick={() => onAdd(preset.days, preset.start, preset.end)}
              className="group flex w-full items-center justify-between gap-3 rounded-[10px] border border-ls-line px-3.5 py-2.5 text-start transition-colors hover:border-ls-primary hover:bg-ls-sage/50"
            >
              <span>
                <span className="block text-[15px] font-semibold text-ls-ink">{preset.label}</span>
                <span className="block text-[13px] text-ls-ink-2">{preset.detail}</span>
              </span>
              <PlusIcon aria-hidden="true" className="size-5 shrink-0 text-ls-ink-2 group-hover:text-ls-primary" strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={submit} noValidate className="mt-6 border-t border-ls-line pt-5">
        <fieldset>
          <legend className="text-[14px] font-semibold text-ls-ink">Days</legend>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => {
              const on = days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(day)}
                  className={cn(
                    "h-10 rounded-[8px] text-[13px] font-semibold transition-colors",
                    on ? "bg-ls-primary text-ls-on-primary" : "border border-ls-line text-ls-ink-2 hover:bg-ls-mist hover:text-ls-ink",
                  )}
                >
                  <span aria-hidden="true">{day.slice(0, 2)}</span>
                  <span className="sr-only">{day}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {SHORTCUTS.map((shortcut) => (
              <button
                key={shortcut.label}
                type="button"
                onClick={() => {
                  setError("");
                  setDays(shortcut.days);
                }}
                className={cn(
                  "text-[13.5px] font-semibold underline-offset-4 hover:underline",
                  sameSet(days, shortcut.days) ? "text-ls-ink" : "text-ls-primary",
                )}
              >
                {shortcut.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-from`} className="text-[14px] font-semibold text-ls-ink">
              From
            </label>
            <select id={`${id}-from`} value={start} onChange={(e) => setStart(Number(e.target.value))} className={selectClass}>
              {TIME_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {clock(m)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-to`} className="text-[14px] font-semibold text-ls-ink">
              To
            </label>
            <select id={`${id}-to`} value={end} onChange={(e) => setEnd(Number(e.target.value))} className={selectClass}>
              {TIME_OPTIONS.filter((m) => m > 0).map((m) => (
                <option key={m} value={m}>
                  {clock(m)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p role="alert" className="mt-2 min-h-5 text-[13px] text-[var(--color-text-error)]">
          {error}
        </p>

        <BrandButton type="submit" icon={PlusIcon} fullWidth className="mt-1">
          {days.length === 1 ? `Add to ${days[0]}` : days.length === 7 ? "Add to every day" : `Add to ${days.length} days`}
        </BrandButton>
      </form>
    </section>
  );
}
