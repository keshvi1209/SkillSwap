import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRightIcon, InboxIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, ArrowLink, Initials, PageIntro, SectionHeading } from "../../components/brand/AppPage";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { displayName } from "../../lib/format";
import { errorMessage, useNotify } from "../../lib/notify";
import { REQUESTS_CHANGED } from "../../lib/navigation";
import { formatDay, formatTime, slotDates, timeAgo } from "../../lib/time";
import TabList from "../landing/TabList";
import { fetchBookings } from "./requestStatus";
import { StatusPill } from "./StatusPill";

const SLOTS_SHOWN = 3;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Who's on the other side of a request, from the signed-in person's point of view. */
const otherName = (request, sent) =>
  displayName(sent ? request.teacher?.name : request.studentName || request.student?.name);

/** Proposed times, soonest first, as "Sat, Dec 12 · 5:00 PM". */
function slotLabels(slots = []) {
  return slots
    .map((slot) => ({ slot, dates: slotDates(slot) }))
    .sort((a, b) => (a.dates?.start ?? Infinity) - (b.dates?.start ?? Infinity))
    .map(({ slot, dates }) => (dates ? `${formatDay(dates.start)} · ${formatTime(dates.start)}` : `${slot.day} · ${slot.startTime}`));
}

/**
 * A pending request as a ticket: who and what on top, their note, the times
 * they proposed, then a perforated strip. Received ones carry Accept and
 * Decline; sent ones say they're waiting.
 */
function PendingTicket({ request, sent, isBusy, onDecide, now }) {
  const name = otherName(request, sent);
  const times = slotLabels(request.selectedSlots);
  const href = `/requests/${request._id}`;

  return (
    <li className="flex flex-col rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card">
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3">
          <Initials name={name} size="sm" />
          <p className="min-w-0 text-[14px] leading-snug text-ls-ink-2">
            <span className="font-semibold text-ls-ink">{sent ? `To ${name}` : name}</span>
            <br />
            {request.createdAt ? `Sent ${timeAgo(request.createdAt, now)}` : "Sent recently"}
          </p>
        </div>

        <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">
          {sent ? "You asked to learn" : "Wants to learn"}
        </p>
        <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug tracking-[-0.015em] text-ls-ink">
          <Link to={href} className="rounded-[4px] hover:underline hover:decoration-ls-ink-2/40 hover:underline-offset-4">
            {request.skillName || "A session"}
          </Link>
        </h3>

        {request.message && (
          <p className="mt-3 line-clamp-3 border-s-2 border-ls-line ps-3 text-[14px] italic leading-relaxed text-ls-ink-2">
            {request.message}
          </p>
        )}

        <div className="mt-4">
          <p className="sr-only">Proposed times:</p>
          {times.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {times.slice(0, SLOTS_SHOWN).map((time) => (
                <li
                  key={time}
                  className="rounded-[6px] border border-dashed border-ls-ink-2/40 px-2 py-1 text-[13px] font-medium tabular-nums text-ls-ink"
                >
                  {time}
                </li>
              ))}
              {times.length > SLOTS_SHOWN && (
                <li className="px-1 py-1 text-[13px] text-ls-ink-2">+{times.length - SLOTS_SHOWN} more</li>
              )}
            </ul>
          ) : (
            <p className="text-[13.5px] text-ls-ink-2">No time picked yet</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t-2 border-dashed border-ls-line px-3 py-2.5">
        <ArrowLink to={href} className="me-auto px-2">
          Details<span className="sr-only"> of {name}&apos;s request</span>
        </ArrowLink>
        {sent ? (
          <StatusPill status="pending" sent />
        ) : (
          <>
            <BrandButton
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={() => onDecide(request, "rejected")}
              aria-label={`Decline ${name}'s request`}
            >
              Decline
            </BrandButton>
            <BrandButton
              size="sm"
              isLoading={isBusy}
              onClick={() => onDecide(request, "accepted")}
              aria-label={`Accept ${name}'s request`}
            >
              Accept
            </BrandButton>
          </>
        )}
      </div>
    </li>
  );
}

/** An answered request: one row that opens the request. */
function AnsweredRow({ request, sent, now }) {
  const name = otherName(request, sent);
  const [firstTime] = slotLabels(request.selectedSlots);

  return (
    <li>
      <Link
        to={`/requests/${request._id}`}
        className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition-colors hover:bg-ls-mist sm:px-5 md:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]"
      >
        <Initials name={name} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold text-ls-ink">{request.skillName || "A session"}</span>
          <span className="block truncate text-[13.5px] text-ls-ink-2">
            {sent ? `You asked ${name}` : `From ${name}`}
            {request.createdAt && <span className="md:hidden"> · {timeAgo(request.createdAt, now)}</span>}
          </span>
        </span>
        <span className="hidden min-w-0 truncate text-[14px] tabular-nums text-ls-ink-2 md:block">
          {firstTime ?? "No time picked"}
          {request.createdAt && <span className="block text-[12.5px] text-ls-ink-2/80">Sent {timeAgo(request.createdAt, now)}</span>}
        </span>
        <StatusPill status={request.status} sent={sent} />
        <ChevronRightIcon
          aria-hidden="true"
          className="hidden size-5 text-ls-ink-2 transition-transform group-hover:translate-x-0.5 md:block"
        />
      </Link>
    </li>
  );
}

function EmptyBox({ sent }) {
  const Icon = sent ? PaperAirplaneIcon : InboxIcon;
  return (
    <div className="flex flex-col items-start gap-4 rounded-ls-panel border border-dashed border-ls-line px-6 py-10 sm:px-10">
      <Icon aria-hidden="true" className="size-7 text-ls-ink-2" />
      <div>
        <p className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
          {sent ? "You haven't asked anyone yet" : "No requests yet"}
        </p>
        <p className="mt-1 max-w-[52ch] text-[15px] leading-relaxed text-ls-ink-2">
          {sent
            ? "Find someone who teaches what you want to learn and pick one of their open times."
            : "When a learner picks one of your open times, their request lands here for you to accept or decline."}
        </p>
      </div>
      <BrandButton to={sent ? "/" : "/availability"} variant="secondary" size="sm">
        {sent ? "Find someone to learn from" : "Check your open times"}
      </BrandButton>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-12">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[280px] animate-pulse rounded-ls-card bg-ls-mist" />
        ))}
      </div>
      <div className="h-[180px] animate-pulse rounded-ls-card bg-ls-mist" />
    </div>
  );
}

/** One sentence on where things stand; requests waiting on you are the highlighted part. */
function Summary({ waitingOnYou, waitingOnThem }) {
  if (!waitingOnYou && !waitingOnThem) return "You're all caught up. New requests show up here.";
  return (
    <>
      {waitingOnYou > 0 && (
        <>
          <mark className="rounded-[3px] bg-ls-highlight px-1 font-semibold text-ls-on-highlight [box-decoration-break:clone]">
            {plural(waitingOnYou, "learner is", "learners are")} waiting on your answer
          </mark>
          .{" "}
        </>
      )}
      {waitingOnThem > 0 && `You're waiting to hear back from ${plural(waitingOnThem, "teacher", "teachers")}.`}
    </>
  );
}

/**
 * Requests: what you've been asked (Received) and what you've asked (Sent).
 * Each box leads with the pending ones as tickets you can act on, then lists
 * everything already answered.
 */
export default function RequestsPage() {
  const { user } = useAuth();
  const notify = useNotify();
  const [params, setParams] = useSearchParams();
  const box = params.get("box") === "sent" ? "sent" : "received";
  const sent = box === "sent";
  const [now] = useState(() => new Date());
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setIsLoading(true);
    setError("");
    fetchBookings(api)
      .then(setBookings)
      .catch(() => setError("We couldn't load your requests."))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const decide = async (request, status) => {
    setBusyId(request._id);
    try {
      const { data } = await api.patch(`/${request._id}/status`, { status });
      setBookings((prev) => prev.map((b) => (b._id === request._id ? { ...b, status: data.status } : b)));
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
      notify.success(status === "accepted" ? "Request accepted. Open it to send a Meet link." : "Request declined");
    } catch (err) {
      notify.error(errorMessage(err, "Couldn't update the request."));
    } finally {
      setBusyId(null);
    }
  };

  const received = useMemo(() => bookings.filter((b) => String(b.teacherId) === user.id), [bookings, user.id]);
  const asked = useMemo(() => bookings.filter((b) => String(b.studentId) === user.id), [bookings, user.id]);
  const list = sent ? asked : received;
  const pending = list.filter((b) => b.status === "pending");
  const answered = list.filter((b) => b.status !== "pending");
  const waitingOnYou = received.filter((b) => b.status === "pending").length;
  const waitingOnThem = asked.filter((b) => b.status === "pending").length;

  const tabs = [
    {
      id: "received",
      label: (
        <span className="inline-flex items-center gap-2">
          Received
          {waitingOnYou > 0 && (
            <span className="rounded-full bg-ls-highlight px-1.5 text-[12px] font-semibold leading-5 tabular-nums text-ls-on-highlight">
              {waitingOnYou}
              <span className="sr-only"> waiting</span>
            </span>
          )}
        </span>
      ),
    },
    { id: "sent", label: "Sent" },
  ];

  return (
    <AppPage>
      <PageIntro eyebrow="Swaps" title="Requests">
        {isLoading ? (
          <span className="inline-block h-[1em] w-72 max-w-full animate-pulse rounded bg-ls-mist align-middle" />
        ) : (
          <Summary waitingOnYou={waitingOnYou} waitingOnThem={waitingOnThem} />
        )}
      </PageIntro>

      <div className="flex flex-col gap-8">
        <TabList
          items={tabs}
          active={box}
          onChange={(next) => setParams(next === "sent" ? { box: "sent" } : {}, { replace: true })}
          label="Requests"
          idPrefix="requests"
          panelId="requests-panel"
        />

        <div role="tabpanel" id="requests-panel" aria-labelledby={`requests-tab-${box}`} className="flex flex-col gap-12">
          {error ? (
            <Banner
              status="error"
              title={error}
              endContent={
                <BrandButton variant="secondary" size="sm" onClick={load}>
                  Try again
                </BrandButton>
              }
            />
          ) : isLoading ? (
            <ListSkeleton />
          ) : list.length === 0 ? (
            <EmptyBox sent={sent} />
          ) : (
            <>
              {pending.length > 0 && (
                <section aria-labelledby="pending-title">
                  <SectionHeading
                    id="pending-title"
                    title={sent ? "Waiting for a reply" : "Needs your answer"}
                    description={
                      sent
                        ? "They'll accept or decline, then send a Google Meet link."
                        : "Accept to book the session, then send a Meet link from the request."
                    }
                  />
                  <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {pending.map((request) => (
                      <PendingTicket
                        key={request._id}
                        request={request}
                        sent={sent}
                        isBusy={busyId === request._id}
                        onDecide={decide}
                        now={now}
                      />
                    ))}
                  </ul>
                </section>
              )}

              {answered.length > 0 && (
                <section aria-labelledby="answered-title">
                  <SectionHeading id="answered-title" title="Answered" />
                  <ul className="mt-5 divide-y divide-ls-line overflow-hidden rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card">
                    {answered.map((request) => (
                      <AnsweredRow key={request._id} request={request} sent={sent} now={now} />
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </AppPage>
  );
}
