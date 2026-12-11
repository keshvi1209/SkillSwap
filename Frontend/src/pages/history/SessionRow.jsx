import { ChatBubbleLeftRightIcon, StarIcon as StarOutline, VideoCameraIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import BrandButton from "../../components/brand/BrandButton";
import DateLeaf from "../../components/brand/DateLeaf";
import { cn } from "../../lib/cn";
import { chatPath } from "../../lib/navigation";
import { formatDay, formatTime } from "../../lib/time";
import { isLive } from "../schedule/scheduleData";
import { durationLabel } from "./sessionsData";

/** Teaching is solid, learning outlined: the same code as the calendar. */
export function RoleTag({ teaching }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[12px] font-semibold",
        teaching ? "bg-ls-primary text-ls-on-primary" : "border border-ls-primary text-ls-primary",
      )}
    >
      {teaching ? "Teaching" : "Learning"}
    </span>
  );
}

const firstName = (name) => String(name || "").split(/\s+/)[0] || "them";

/**
 * What can be done with a session from its row. Coming up: Join. Finished and
 * learned: rate the teacher (or show your rating). Finished and taught: Message.
 * `review` is undefined while unknown, null when not written yet.
 */
function RowActions({ event, now, isPast, review, onReview }) {
  if (!isPast) {
    if (!event.meetLink) return null;
    const live = isLive(event, now);
    return (
      <BrandButton
        href={event.meetLink}
        target="_blank"
        rel="noreferrer"
        size="sm"
        variant={live ? "highlight" : "secondary"}
        icon={VideoCameraIcon}
      >
        {live ? "Join now" : "Join"}
        <span className="sr-only">
          {" "}
          {event.skill} on Google Meet (opens in a new tab)
        </span>
      </BrandButton>
    );
  }

  if (event.teaching) {
    if (!event.other.email) return null;
    return (
      <BrandButton to={chatPath(event.other.email, event.other.name)} size="sm" variant="ghost" icon={ChatBubbleLeftRightIcon}>
        Message<span className="sr-only"> {event.other.name}</span>
      </BrandButton>
    );
  }

  if (!event.other.id || review === undefined) return null;
  if (review) {
    return (
      <span className="inline-flex items-center gap-1.5 px-1 text-[13.5px] font-medium text-ls-ink-2">
        <StarIcon aria-hidden="true" className="size-4 text-ls-highlight" />
        {review.rating ? `You rated ${review.rating}/5` : "Reviewed"}
      </span>
    );
  }
  return (
    <BrandButton size="sm" variant="secondary" icon={StarOutline} onClick={() => onReview(event)}>
      Rate {firstName(event.other.name)}
    </BrandButton>
  );
}

/** A session as a row: date leaf, skill and role, when and with whom; the row opens the session ticket. */
export default function SessionRow({ event, now, isPast = false, review, onOpen, onReview }) {
  const live = !isPast && isLive(event, now);
  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-ls-card border bg-ls-card p-3 pe-4 sm:flex-nowrap",
        live ? "border-ls-highlight ring-2 ring-ls-highlight" : "border-ls-line",
        !isPast && "shadow-ls-card",
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(event)}
        className="group flex min-w-0 flex-1 basis-64 items-center gap-4 rounded-[8px] text-start"
      >
        <DateLeaf date={event.start} isMuted={isPast} aria-hidden="true" />
        <span className="min-w-0">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="min-w-0 text-[16px] font-semibold text-ls-ink sm:truncate group-hover:underline group-hover:decoration-ls-ink-2/40 group-hover:underline-offset-4">
              {event.skill}
            </span>
            <RoleTag teaching={event.teaching} />
          </span>
          <span className="mt-0.5 block text-[14px] sm:truncate tabular-nums text-ls-ink-2">
            {formatDay(event.start)} · {formatTime(event.start)}
            {isPast ? ` · ${durationLabel(event)}` : ` – ${formatTime(event.end)}`}
            {event.other.name && ` · with ${event.other.name}`}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-2 ps-[72px] empty:hidden sm:ps-0">
        <RowActions event={event} now={now} isPast={isPast} review={review} onReview={onReview} />
      </div>
    </li>
  );
}
