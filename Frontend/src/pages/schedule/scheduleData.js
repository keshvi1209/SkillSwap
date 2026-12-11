import { displayName } from "../../lib/format";
import { minutesOf, to24h } from "../../lib/time";

export const DAY_MS = 24 * 60 * 60_000;

export function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function addDays(value, days) {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

/** Monday of the week containing `value` (weeks run Monday to Sunday, as open times do). */
export function startOfWeek(value) {
  const date = startOfDay(value);
  return addDays(date, -((date.getDay() + 6) % 7));
}

export const sameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();

export const weekdayName = (date) => date.toLocaleDateString("en-US", { weekday: "long" });

export const minutesIntoDay = (date) => date.getHours() * 60 + date.getMinutes();

/** A meeting from /meet/my-calendar as a calendar event, from the signed-in person's side. */
export function toEvent(meeting, userId) {
  const teaching = String(meeting.teacherId?._id ?? meeting.teacherId) === String(userId);
  const other = (teaching ? meeting.studentId : meeting.teacherId) ?? {};
  return {
    id: meeting._id,
    skill: meeting.skillName || "Session",
    start: new Date(meeting.startTime),
    end: new Date(meeting.endTime),
    meetLink: meeting.meetLink,
    teaching,
    other: { id: other._id ?? null, name: other.name ? displayName(other.name) : null, email: other.email ?? null },
  };
}

/** Open (unbooked) slots for one date, from the weekly availability, as { start, end } minutes. */
/** Happening now, or starting within 15 minutes: marked in highlighter yellow. */
export function isLive(event, now) {
  return event.end >= now && now >= new Date(event.start.getTime() - 15 * 60_000);
}

export function openSlotsOn(date, availability, now) {
  const day = availability.find((d) => d.day === weekdayName(date));
  // With `now`, slots that have already ended are left out: nobody can book them.
  const cutoff = !now ? -1 : sameDay(date, now) ? minutesIntoDay(now) : date < now ? Infinity : -1;
  return (day?.slots ?? [])
    .filter((slot) => !slot.booked)
    .map((slot) => {
      const start = slot.startTime24 || to24h(slot.startTime);
      const end = slot.endTime24 || to24h(slot.endTime);
      return start && end ? { id: slot._id ?? start, start: minutesOf(start), end: minutesOf(end), label: slot.startTime } : null;
    })
    .filter((slot) => slot && slot.end > cutoff)
    .sort((a, b) => a.start - b.start);
}

/**
 * Side-by-side lanes for overlapping events in one day, so none hide another.
 * Returns each event with `lane` and `lanes` (how many share its cluster).
 */
export function layoutDay(events) {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const placed = [];
  let cluster = [];
  let clusterEnd = 0;

  const close = () => {
    const lanes = Math.max(...cluster.map((e) => e.lane)) + 1;
    cluster.forEach((e) => placed.push({ ...e, lanes }));
    cluster = [];
  };

  for (const event of sorted) {
    if (cluster.length && event.start >= clusterEnd) close();
    const taken = new Set(cluster.filter((e) => e.end > event.start).map((e) => e.lane));
    let lane = 0;
    while (taken.has(lane)) lane += 1;
    cluster.push({ ...event, lane });
    clusterEnd = Math.max(clusterEnd, event.end.getTime());
  }
  if (cluster.length) close();
  return placed;
}

/** Whole hours shown in the week grid: everything that week has, and never less than 8:00–20:00. */
export function hourRange(days, events, availability) {
  let first = 8 * 60;
  let last = 20 * 60;
  for (const date of days) {
    for (const slot of openSlotsOn(date, availability)) {
      first = Math.min(first, slot.start);
      last = Math.max(last, slot.end);
    }
  }
  for (const event of events) {
    if (!days.some((d) => sameDay(d, event.start))) continue;
    first = Math.min(first, minutesIntoDay(event.start));
    last = Math.max(last, sameDay(event.start, event.end) ? minutesIntoDay(event.end) : 24 * 60);
  }
  return [Math.floor(first / 60), Math.min(24, Math.ceil(last / 60))];
}

/** Total open minutes in a week of availability (unbooked only). */
export function openMinutesPerWeek(availability) {
  return availability.reduce(
    (sum, day) =>
      sum +
      (day.slots ?? [])
        .filter((slot) => !slot.booked)
        .reduce((s, slot) => {
          const start = slot.startTime24 || to24h(slot.startTime);
          const end = slot.endTime24 || to24h(slot.endTime);
          return start && end ? s + Math.max(0, minutesOf(end) - minutesOf(start)) : s;
        }, 0),
    0,
  );
}

// How each kind of block is drawn, shared by every view and the legend.
// The theme colours every <p>, so text colour goes on each line, not only the block.
export const TONE = {
  teaching: { block: "bg-ls-primary hover:bg-ls-primary-hover", text: "text-ls-on-primary", label: "Teaching" },
  learning: {
    block: "border-2 border-ls-primary bg-ls-card hover:bg-ls-sage",
    text: "text-ls-ink",
    label: "Learning",
  },
  open: { block: "border border-dashed border-ls-ink-2/40 bg-ls-mist/60", text: "text-ls-ink-2", label: "Open time" },
};

export const toneOf = (event) => (event.teaching ? TONE.teaching : TONE.learning);
