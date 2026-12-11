import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { displayName } from "../../lib/format";
import { formatDay, formatTime, slotDates } from "../../lib/time";

const SHOWN = 3;

function RequestTicket({ request }) {
  const name = displayName(request.studentName);
  const slots = request.selectedSlots ?? [];
  const first = slots[0] ? slotDates(slots[0]) : null;

  return (
    <li className="group relative flex flex-col rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card transition-[border-color] duration-300 hover:border-ls-primary/40 has-[a:focus-visible]:border-ls-primary">
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">Wants to learn</p>
        <h3 className="mt-1 font-display text-[19px] font-semibold leading-snug tracking-[-0.015em] text-ls-ink">
          <Link
            to={`/requests/${request._id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-ls-card"
          >
            {request.skillName || "A session with you"}
          </Link>
        </h3>
        <p className="mt-1 text-[14px] text-ls-ink-2">from {name}</p>
        {request.message && (
          <p className="mt-3 line-clamp-2 border-s-2 border-ls-line ps-3 text-[14px] italic leading-relaxed text-ls-ink-2">
            {request.message}
          </p>
        )}
      </div>
      <div className="flex border-t-2 border-dashed border-ls-line text-[13.5px]">
        <span className="flex-1 px-5 py-3 font-medium tabular-nums text-ls-ink">
          {first ? `${formatDay(first.start)} · ${formatTime(first.start)}` : "Time to agree"}
          {slots.length > 1 && <span className="text-ls-ink-2"> · +{slots.length - 1} more</span>}
        </span>
        <span
          aria-hidden="true"
          className="flex items-center gap-1 rounded-br-[9px] border-s-2 border-dashed border-ls-line px-5 font-semibold text-ls-primary transition-colors duration-300 group-hover:bg-ls-sage"
        >
          Review
          <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
        </span>
      </div>
    </li>
  );
}

/** Pending requests, newest first: the one thing on this page that needs a reply. */
export default function WaitingOnYou({ requests }) {
  if (requests.length === 0) return null;

  return (
    <section aria-labelledby="waiting-title">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex items-center gap-3">
          <h2 id="waiting-title" className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ls-ink">
            Waiting on you
          </h2>
          <span className="rounded-full bg-ls-highlight px-2.5 py-0.5 text-[13px] font-semibold tabular-nums text-ls-on-highlight">
            {requests.length}
            <span className="sr-only"> {requests.length === 1 ? "request" : "requests"}</span>
          </span>
        </div>
        {requests.length > SHOWN && (
          <Link to="/requests" className="group inline-flex items-center gap-1 text-[14.5px] font-semibold text-ls-primary">
            All {requests.length} requests
            <ArrowRightIcon aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
          </Link>
        )}
      </div>
      <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {requests.slice(0, SHOWN).map((request) => (
          <RequestTicket key={request._id} request={request} />
        ))}
      </ul>
    </section>
  );
}
