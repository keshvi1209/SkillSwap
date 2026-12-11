import { Link } from "react-router-dom";
import { VideoCameraIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";
import { formatLongDate, formatTime } from "../../lib/time";
import { isLive } from "../schedule/scheduleData";
import { countdown } from "./sessionsData";

const onDeepLink =
  "inline-flex h-11 items-center gap-2 rounded-ls-control px-5 text-[15px] font-semibold transition-[filter,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ls-on-deep";

function DeepPanel({ labelledBy, children }) {
  return (
    <section
      aria-labelledby={labelledBy}
      className="relative flex min-h-[280px] flex-col overflow-hidden rounded-ls-panel bg-ls-deep p-6 text-ls-on-deep shadow-ls-panel sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-28 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(95_204_168/0.26),transparent)]"
      />
      {children}
    </section>
  );
}

/**
 * The next session, big, on the deep panel: what, with whom, when, how long
 * until it starts, and Join. Turns highlighter yellow once it's about to start.
 */
export default function NextUp({ event, now, onOpen }) {
  if (!event) {
    return (
      <DeepPanel labelledBy="next-up-heading">
        <h2 id="next-up-heading" className="relative text-[13px] font-semibold uppercase tracking-[0.1em] text-ls-on-deep-2">
          Next up
        </h2>
        <p className="relative mt-5 max-w-[22ch] font-display text-[clamp(1.75rem,1.4vw+1.2rem,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ls-on-deep">
          Nothing booked yet.
        </p>
        <p className="relative mt-3 max-w-[48ch] text-[16px] leading-relaxed text-ls-on-deep-2">
          Ask someone to teach you, or accept a request. Once a Meet link is sent, the session shows up here.
        </p>
        <div className="relative mt-auto flex flex-wrap gap-3 pt-8">
          <Link to="/" className={cn(onDeepLink, "bg-brand-mint text-brand-deep hover:brightness-105")}>
            Find someone to learn from
          </Link>
          <Link to="/requests" className={cn(onDeepLink, "border border-brand-line-on-deep text-ls-on-deep hover:bg-white/[0.06]")}>
            See requests
          </Link>
        </div>
      </DeepPanel>
    );
  }

  const live = isLive(event, now);
  return (
    <DeepPanel labelledBy="next-up-heading">
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <h2 id="next-up-heading" className="text-[13px] font-semibold uppercase tracking-[0.1em] text-ls-on-deep-2">
          Next up · {event.teaching ? "You're teaching" : "You're learning"}
        </h2>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-[13.5px] font-semibold tabular-nums",
            live ? "bg-ls-highlight text-ls-on-highlight" : "bg-white/10 text-ls-on-deep",
          )}
        >
          {countdown(event, now)}
        </span>
      </div>

      <p className="relative mt-5 font-display text-[clamp(1.875rem,1.6vw+1.25rem,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ls-on-deep">
        {event.skill}
      </p>
      <p className="relative mt-3 text-[16px] leading-relaxed text-ls-on-deep-2">
        {event.other.name && (
          <>
            with <span className="font-semibold text-ls-on-deep">{event.other.name}</span>
            <br />
          </>
        )}
        <span className="tabular-nums">
          {formatLongDate(event.start)} · {formatTime(event.start)} – {formatTime(event.end)}
        </span>
      </p>

      <div className="relative mt-auto flex flex-wrap gap-3 pt-8">
        {event.meetLink && (
          <a
            href={event.meetLink}
            target="_blank"
            rel="noreferrer"
            className={cn(
              onDeepLink,
              live ? "bg-ls-highlight text-ls-on-highlight hover:brightness-95" : "bg-brand-mint text-brand-deep hover:brightness-105",
            )}
          >
            <VideoCameraIcon aria-hidden="true" className="size-[18px]" strokeWidth={2} />
            Join Google Meet<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => onOpen(event)}
          className={cn(onDeepLink, "border border-brand-line-on-deep text-ls-on-deep hover:bg-white/[0.06]")}
        >
          Details
        </button>
      </div>
    </DeepPanel>
  );
}
