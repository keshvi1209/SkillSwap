import { WEEKDAYS, minutesOf, to12h, to24h, weekdayIndex } from "../../lib/time";

export const DAY_MINUTES = 24 * 60;

/** Minutes since midnight → "HH:MM". */
export const hhmm = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** "6:00 PM", or "6 PM" with `short` when it's on the hour. */
export function clock(minutes, { short = false } = {}) {
  const label = to12h(hhmm(minutes % DAY_MINUTES));
  return short ? label.replace(":00", "") : label;
}

export const rangeLabel = (slot) => `${clock(slot.start)} – ${clock(slot.end)}`;

export const sortSlots = (list) =>
  [...list].sort((a, b) => weekdayIndex(a.day) - weekdayIndex(b.day) || a.start - b.start);

/**
 * Backend shape [{ day, slots: [...] }] → one flat list of { day, start, end }
 * in minutes. The slot's id and booking fields ride along untouched.
 */
export function flatten(availability = []) {
  return sortSlots(
    availability.flatMap(({ day, slots = [] }) =>
      slots
        .map((slot) => ({
          _id: slot._id,
          booked: slot.booked ?? false,
          bookedBy: slot.bookedBy ?? null,
          day,
          start: minutesOf(slot.startTime24 || to24h(slot.startTime)),
          end: minutesOf(slot.endTime24 || to24h(slot.endTime)),
        }))
        .filter((slot) => Number.isFinite(slot.start) && Number.isFinite(slot.end) && slot.end > slot.start),
    ),
  );
}

/** Flat list → backend shape. Ids are kept so requests made against a slot still find it. */
export function group(slots) {
  return WEEKDAYS.map((day) => ({
    day,
    slots: sortSlots(slots.filter((s) => s.day === day)).map((s) => ({
      ...(s._id ? { _id: s._id } : {}),
      startTime: to12h(hhmm(s.start)),
      endTime: to12h(hhmm(s.end)),
      startTime24: hhmm(s.start),
      endTime24: hhmm(s.end),
      booked: s.booked ?? false,
      bookedBy: s.bookedBy ?? null,
    })),
  })).filter((entry) => entry.slots.length > 0);
}

/** A comparable fingerprint, to tell whether there are unsaved changes. */
export const keyOf = (slots) => JSON.stringify(sortSlots(slots).map((s) => [s.day, s.start, s.end]));

/**
 * Add start–end (minutes) to each day. Anything it overlaps or touches on
 * that day merges into one block, which keeps the earliest block's id.
 */
export function addRange(slots, days, start, end) {
  let next = slots;
  for (const day of days) {
    const touching = next.filter((s) => s.day === day && s.start <= end && start <= s.end);
    const merged = touching.reduce(
      (acc, s) => ({ ...acc, start: Math.min(acc.start, s.start), end: Math.max(acc.end, s.end) }),
      { ...(touching.sort((a, b) => a.start - b.start)[0] ?? { booked: false, bookedBy: null }), day, start, end },
    );
    next = [...next.filter((s) => !touching.includes(s)), merged];
  }
  return sortSlots(next);
}

export const removeSlot = (slots, target) => slots.filter((s) => s !== target);

export function totals(slots) {
  const minutes = slots.reduce((sum, s) => sum + (s.end - s.start), 0);
  const days = new Set(slots.map((s) => s.day)).size;
  return { minutes, days, hours: Math.round((minutes / 60) * 10) / 10 };
}

/** Every 15 minutes from midnight to 11:45 PM, for the From / To pickers. */
export const TIME_OPTIONS = Array.from({ length: DAY_MINUTES / 15 }, (_, i) => i * 15);

export const WEEKDAY_SET = WEEKDAYS.slice(0, 5);
export const WEEKEND_SET = WEEKDAYS.slice(5);

export const PRESETS = [
  { id: "evenings", label: "Weekday evenings", detail: "Mon–Fri, 6–8 PM", days: WEEKDAY_SET, start: 18 * 60, end: 20 * 60 },
  { id: "lunch", label: "Lunch breaks", detail: "Mon–Fri, 1–2 PM", days: WEEKDAY_SET, start: 13 * 60, end: 14 * 60 },
  { id: "weekends", label: "Weekend mornings", detail: "Sat–Sun, 10 AM–1 PM", days: WEEKEND_SET, start: 10 * 60, end: 13 * 60 },
];
