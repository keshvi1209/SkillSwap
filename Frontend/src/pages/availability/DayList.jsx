import { XMarkIcon } from "@heroicons/react/24/outline";
import { WEEKDAYS } from "../../lib/time";
import { rangeLabel } from "./availabilityData";

/** The week as a list of days with their hours as removable chips. Used on phones instead of the grid. */
export default function DayList({ slots, onRemove }) {
  return (
    <ul className="flex flex-col divide-y divide-ls-line overflow-hidden rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card">
      {WEEKDAYS.map((day) => {
        const daySlots = slots.filter((s) => s.day === day);
        return (
          <li key={day} className="flex flex-col gap-2 px-4 py-3.5">
            <h3 className="text-[15px] font-semibold text-ls-ink">{day}</h3>
            {daySlots.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {daySlots.map((slot) => (
                  <li
                    key={`${slot.start}-${slot.end}`}
                    className="inline-flex items-center gap-1 rounded-full bg-ls-primary py-1 ps-3 pe-1 text-[14px] font-medium tabular-nums text-ls-on-primary"
                  >
                    {rangeLabel(slot)}
                    <button
                      type="button"
                      onClick={() => onRemove(slot)}
                      className="flex size-6 items-center justify-center rounded-full hover:bg-white/20"
                    >
                      <XMarkIcon aria-hidden="true" className="size-4" strokeWidth={2.25} />
                      <span className="sr-only">
                        Remove {day} {rangeLabel(slot)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-ls-ink-2">Not open</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
