// Helpers for the "9:00 AM" / "09:00" time strings the backend stores on slots.

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const JS_DAY_INDEX = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };

/** "9:05 PM" → "21:05". Already-24h input ("21:05") is returned normalised. */
export function to24h(time) {
  if (!time) return "";
  const match = String(time).trim().match(/^(\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?$/);
  if (!match) return "";
  let hour = Number(match[1]);
  const minute = match[2];
  const period = match[3]?.toUpperCase();
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}:${minute}`;
}

/** "21:05" → "9:05 PM". */
export function to12h(time24) {
  const [h, m] = String(time24 || "").split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** Minutes since midnight for a 24h "HH:MM" string. */
export function minutesOf(time24) {
  const [h, m] = String(time24 || "").split(":").map(Number);
  return h * 60 + m;
}

/** Sort key for a weekday name, Monday first. */
export function weekdayIndex(day) {
  const index = WEEKDAYS.indexOf(day);
  return index === -1 ? 99 : index;
}

/** The next date (today included) that falls on `dayName`. */
export function nextDateForWeekday(dayName, from = new Date()) {
  const target = JS_DAY_INDEX[dayName];
  if (target === undefined) return null;
  const date = new Date(from);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + ((target + 7 - date.getDay()) % 7));
  return date;
}

/**
 * Concrete start and end Dates for a booked slot. Uses the date the student
 * picked when the request has it, otherwise the next matching weekday.
 */
export function slotDates(slot) {
  const start24 = slot.startTime24 || to24h(slot.startTime);
  const end24 = slot.endTime24 || to24h(slot.endTime);
  if (!start24 || !end24) return null;

  let day = slot.date ? new Date(slot.date) : nextDateForWeekday(slot.day);
  if (!day || Number.isNaN(day.getTime())) return null;
  // A picked date that has already passed falls back to the next matching weekday.
  if (slot.date && withTime(day, end24) < new Date()) day = nextDateForWeekday(slot.day);
  if (!day) return null;

  return { start: withTime(day, start24), end: withTime(day, end24) };
}

function withTime(date, time24) {
  const result = new Date(date);
  const [h, m] = time24.split(":").map(Number);
  result.setHours(h, m, 0, 0);
  return result;
}

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export const formatDay = (value) =>
  new Date(value).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

export const formatLongDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

const RELATIVE_UNITS = [
  ["year", 365 * 24 * 60],
  ["month", 30 * 24 * 60],
  ["week", 7 * 24 * 60],
  ["day", 24 * 60],
  ["hour", 60],
  ["minute", 1],
];

/** "2 hours ago", "yesterday", "just now". */
export function timeAgo(value, now = new Date()) {
  const minutes = (new Date(value) - now) / 60_000;
  if (Number.isNaN(minutes)) return "";
  if (Math.abs(minutes) < 1) return "just now";
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const [unit, size] = RELATIVE_UNITS.find(([, length]) => Math.abs(minutes) >= length);
  return format.format(Math.round(minutes / size), unit);
}

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

/** Whole days from `now`'s date back to `value`'s date (0 = today, 1 = yesterday). */
const daysAgo = (value, now) => Math.round((startOfDay(now) - startOfDay(value)) / 86_400_000);

/** Compact stamp for lists: "9:41 PM" today, "Tue" this week, "Dec 3" before that. */
export function shortStamp(value, now = new Date()) {
  const days = daysAgo(value, now);
  if (days <= 0) return formatTime(value);
  if (days < 7) return new Date(value).toLocaleDateString(undefined, { weekday: "short" });
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Heading for a day in a message thread: "Today", "Yesterday", "Monday, December 7". */
export function dayLabel(value, now = new Date()) {
  const days = daysAgo(value, now);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return formatLongDate(value);
}

export const isSameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();
