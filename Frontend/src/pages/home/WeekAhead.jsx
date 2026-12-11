import { Link } from "react-router-dom";
import { ArrowRightIcon, VideoCameraIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";
import { displayName } from "../../lib/format";
import { formatTime, minutesOf, to24h } from "../../lib/time";

const OPEN_SHOWN = 2;

const sameDay = (a, b) => a.toDateString() === b.toDateString();

/** Seven days from today, each with its sessions and the open times still free on that weekday. */
function buildWeek(sessions, availability, now) {
  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
    const isToday = offset === 0;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const open = (availability.find((d) => d.day === weekday)?.slots ?? [])
      .filter((slot) => !slot.booked)
      .map((slot) => ({ ...slot, start24: slot.startTime24 || to24h(slot.startTime) }))
      .filter((slot) => slot.start24 && (!isToday || minutesOf(slot.start24) > nowMinutes))
      .sort((a, b) => minutesOf(a.start24) - minutesOf(b.start24));

    return {
      date,
      isToday,
      sessions: sessions.filter((s) => sameDay(s.start, date)),
      open,
    };
  });
}

// The theme colours every <p>, so text colours here are set on each line rather than inherited.
function SessionTicket({ session, now }) {
  const live = now >= new Date(session.start.getTime() - 15 * 60_000) && now < session.end;
  return (
    <li className="rounded-[8px] bg-ls-primary p-2.5 text-ls-on-primary">
      <p className="text-[12px] font-semibold tabular-nums text-ls-on-primary/85">
        {formatTime(session.start)} · {session.role === "teaching" ? "Teaching" : "Learning"}
      </p>
      <p className="mt-0.5 text-[14px] font-semibold leading-snug text-ls-on-primary">{session.skill}</p>
      {session.withName && (
        <p className="mt-0.5 truncate text-[12.5px] text-ls-on-primary/85">with {displayName(session.withName)}</p>
      )}
      {live && session.meetLink && (
        <a
          href={session.meetLink}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 rounded-full bg-ls-highlight px-2.5 py-1 text-[12.5px] font-semibold text-ls-on-highlight"
        >
          <VideoCameraIcon aria-hidden="true" className="size-3.5" />
          Join now<span className="sr-only"> on Google Meet (opens in a new tab)</span>
        </a>
      )}
    </li>
  );
}

function Day({ day, now }) {
  const { date, isToday, sessions, open } = day;
  const extra = open.length - OPEN_SHOWN;
  const isEmpty = sessions.length === 0 && open.length === 0;

  return (
    <li
      className={cn(
        "flex min-h-[200px] w-[148px] shrink-0 sm:w-[164px] snap-start flex-col rounded-ls-card border bg-ls-card p-3 lg:w-auto",
        isToday ? "border-ls-primary shadow-ls-card" : "border-ls-line",
      )}
    >
      <h3 className="flex items-baseline justify-between gap-2">
        <span className={cn("text-[13px] font-semibold uppercase tracking-[0.08em]", isToday ? "text-ls-primary" : "text-ls-ink-2")}>
          {isToday ? "Today" : date.toLocaleDateString(undefined, { weekday: "short" })}
        </span>
        <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-ls-ink tabular-nums">
          {date.getDate()}
          <span className="sr-only"> {date.toLocaleDateString(undefined, { month: "long" })}</span>
        </span>
      </h3>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        {sessions.length > 0 && (
          <ul className="flex flex-col gap-2">
            {sessions.map((session) => (
              <SessionTicket key={session.id} session={session} now={now} />
            ))}
          </ul>
        )}

        {open.length > 0 && (
          <div>
            <p className="sr-only">Open times:</p>
            <ul className="flex flex-wrap gap-1.5">
              {open.slice(0, OPEN_SHOWN).map((slot) => (
                <li
                  key={slot._id ?? slot.start24}
                  className="rounded-[6px] border border-dashed border-ls-ink-2/40 px-2 py-1 text-[12.5px] font-medium tabular-nums text-ls-ink-2"
                >
                  {slot.startTime}
                </li>
              ))}
              {extra > 0 && <li className="px-1 py-1 text-[12.5px] text-ls-ink-2">+{extra}</li>}
            </ul>
          </div>
        )}

        {isEmpty && <p className="mt-auto text-[13px] text-ls-ink-2/80">Nothing planned</p>}
      </div>
    </li>
  );
}

/**
 * The next seven days at a glance: booked sessions as solid tickets, open times
 * still free as dashed chips. Scrolls sideways on narrow screens.
 */
export default function WeekAhead({ sessions, availability, hasAvailability, isLoading, now }) {
  const week = buildWeek(sessions, availability, now);

  return (
    <section aria-labelledby="week-title">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="week-title" className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ls-ink">
            Your week
          </h2>
          <p className="mt-1 text-[15px] text-ls-ink-2">
            Booked sessions, and the open times learners can still pick.
          </p>
        </div>
        <Link
          to="/schedule"
          className="group inline-flex items-center gap-1 text-[14.5px] font-semibold text-ls-primary"
        >
          Open calendar
          <ArrowRightIcon aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
        </Link>
      </div>

      {isLoading ? (
        <div aria-hidden="true" className="mt-5 flex gap-3 overflow-hidden lg:grid lg:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="h-[200px] w-[148px] shrink-0 sm:w-[164px] animate-pulse rounded-ls-card bg-ls-mist lg:w-auto" />
          ))}
        </div>
      ) : (
        <ol className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 lg:pb-0">
          {week.map((day) => (
            <Day key={day.date.toISOString()} day={day} now={now} />
          ))}
        </ol>
      )}

      {!isLoading && !hasAvailability && (
        <p className="mt-4 text-[14.5px] text-ls-ink-2">
          No open times yet, so nobody can book you.{" "}
          <Link to="/availability" className="font-semibold text-ls-primary underline-offset-4 hover:underline">
            Set your open times
          </Link>
        </p>
      )}
    </section>
  );
}
