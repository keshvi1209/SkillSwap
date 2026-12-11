import { formatDay } from "../../lib/time";
import { DAY_MS, sameDay, startOfDay } from "../schedule/scheduleData";

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const hoursOf = (event) => (event.end - event.start) / 36e5;

/** Hours to one decimal, without a trailing ".0": 1, 1.5, 12. */
export const formatHours = (hours) => String(Math.round(hours * 10) / 10);

/** "45 min", "1 h", "1 h 30 min". */
export function durationLabel(event) {
  const minutes = Math.round((event.end - event.start) / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** How far off a session is, in words: "Happening now", "In 40 min", "Tomorrow", "In 3 days". */
export function countdown(event, now) {
  if (now >= event.start && now <= event.end) return "Happening now";
  const minutes = Math.max(1, Math.ceil((event.start - now) / 60_000));
  if (minutes < 60) return `In ${minutes} min`;
  if (sameDay(event.start, now)) return `In ${plural(Math.round(minutes / 60), "hour", "hours")}`;
  const days = Math.round((startOfDay(event.start) - startOfDay(now)) / DAY_MS);
  if (days === 1) return "Tomorrow";
  if (days < 7) return `In ${days} days`;
  return formatDay(event.start);
}

/** Events (already in display order) grouped under "December 2026" headings. */
export function groupByMonth(events) {
  const groups = [];
  for (const event of events) {
    const key = `${event.start.getFullYear()}-${event.start.getMonth()}`;
    let group = groups.at(-1);
    if (group?.key !== key) {
      group = {
        key,
        label: event.start.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
        events: [],
      };
      groups.push(group);
    }
    group.events.push(event);
  }
  return groups;
}

/** Totals across finished sessions: hours each way, and how many people and skills. */
export function swapTotals(past) {
  const taught = past.filter((e) => e.teaching).reduce((sum, e) => sum + hoursOf(e), 0);
  const learned = past.filter((e) => !e.teaching).reduce((sum, e) => sum + hoursOf(e), 0);
  const people = new Set(past.map((e) => e.other.id ?? e.other.name).filter(Boolean)).size;
  const skills = new Set(past.map((e) => e.skill.trim().toLowerCase())).size;
  return { taught, learned, people, skills };
}

/** One line on how giving and getting compare. */
export function balanceLine({ taught, learned }) {
  if (taught === 0 && learned === 0) return "Your first finished session starts the count.";
  if (learned === 0) return "So far you've only taught. Book something to learn: that's the other half of a swap.";
  if (taught === 0) return "So far you've only learned. Teaching one session gives something back.";
  const ratio = taught / learned;
  if (ratio >= 0.8 && ratio <= 1.25) return "Nicely even: you give about as much as you get.";
  return ratio > 1
    ? "You've taught more than you've learned. Maybe it's your turn to learn something."
    : "You've learned more than you've taught. A session teaching would even it out.";
}
