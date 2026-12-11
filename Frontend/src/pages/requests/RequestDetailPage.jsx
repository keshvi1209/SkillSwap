import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChatBubbleLeftRightIcon,
  CheckIcon,
  VideoCameraIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import DateLeaf from "../../components/brand/DateLeaf";
import { AppPage, Initials, PageIntro, SectionHeading } from "../../components/brand/AppPage";
import { REQUESTS_CHANGED, chatPath } from "../../lib/navigation";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { errorMessage, useNotify } from "../../lib/notify";
import { useGoogleSignIn } from "../../lib/useGoogleSignIn";
import { formatTime, slotDates, timeAgo } from "../../lib/time";
import api from "../../services/api";
import { displayName } from "../../lib/format";
import { fetchBookings } from "./requestStatus";
import { StatusPill } from "./StatusPill";

/**
 * The proposed times. When the teacher still has to send a Meet link they are
 * radio cards (pick the one to schedule); otherwise a plain list.
 */
function ProposedTimes({ slots, isPicking, picked, onPick }) {
  if (slots.length === 0) {
    return <p className="mt-4 text-[15px] text-ls-ink-2">No times were picked. Message them to agree on one.</p>;
  }

  const body = (slot) => (
    <>
      <DateLeaf date={slot.dates?.start} fallbackDay={slot.day} isActive={isPicking && String(slot.index) === picked} />
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-ls-ink">
          {slot.dates ? slot.dates.start.toLocaleDateString(undefined, { weekday: "long" }) : slot.day}
        </span>
        <span className="block text-[14px] tabular-nums text-ls-ink-2">
          {slot.startTime} – {slot.endTime}
        </span>
      </span>
    </>
  );

  if (!isPicking) {
    return (
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {slots.map((slot) => (
          <li key={slot.key} className="flex items-center gap-4 rounded-ls-card border border-ls-line bg-ls-card p-3">
            {body(slot)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <fieldset className="mt-5">
      <legend className="sr-only">Pick the time to schedule</legend>
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {slots.map((slot) => {
          const checked = String(slot.index) === picked;
          return (
            <label
              key={slot.key}
              className={cn(
                "relative flex cursor-pointer items-center gap-4 rounded-ls-card border bg-ls-card p-3 transition-colors",
                "has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ls-primary/40",
                checked ? "border-ls-primary shadow-ls-card" : "border-ls-line hover:border-ls-ink-2/50",
              )}
            >
              <input
                type="radio"
                name="slot"
                value={slot.index}
                checked={checked}
                onChange={() => onPick(String(slot.index))}
                className="sr-only"
              />
              {body(slot)}
              <CheckCircleIcon
                aria-hidden="true"
                className={cn("ms-auto size-6 shrink-0 text-ls-primary transition-opacity", checked ? "opacity-100" : "opacity-0")}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** A numbered step in the teacher's panel: done steps get a tick, the current one is outlined. */
function Step({ number, title, state, children }) {
  return (
    <li className="relative flex gap-4">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold",
          state === "done" && "bg-ls-primary text-ls-on-primary",
          state === "current" && "border-2 border-ls-primary text-ls-primary",
          state === "later" && "border-2 border-ls-line text-ls-ink-2",
        )}
      >
        {state === "done" ? <CheckIcon className="size-4" strokeWidth={3} /> : number}
      </span>
      <div className="min-w-0 flex-1 pb-1">
        <h3 className={cn("pt-1 text-[16px] font-semibold", state === "later" ? "text-ls-ink-2" : "text-ls-ink")}>
          {title}
          {state === "done" && <span className="sr-only"> (done)</span>}
        </h3>
        {children && <div className="mt-2 flex flex-col gap-3">{children}</div>}
      </div>
    </li>
  );
}

function PanelCard({ children, className }) {
  return (
    <section className={cn("rounded-ls-panel border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6", className)}>
      {children}
    </section>
  );
}

/**
 * One request. The teacher answers it and sends the Meet link from here, in two
 * steps; the learner sees where it stands and can withdraw while it's pending.
 */
export default function RequestDetailPage() {
  const { id } = useParams();
  const { user, signIn } = useAuth();
  const notify = useNotify();
  const [now] = useState(() => new Date());
  const [request, setRequest] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(""); // which action is running
  const [slotIndex, setSlotIndex] = useState("0");
  const [needsGoogle, setNeedsGoogle] = useState(false);

  const load = useCallback(async () => {
    try {
      const bookings = await fetchBookings(api);
      const found = bookings.find((b) => b._id === id);
      if (!found) {
        setError("This request doesn't exist or isn't yours to view.");
        return;
      }
      setRequest(found);
      const res = await api.get("/meet/my-calendar").catch(() => ({ data: [] }));
      setMeetings((Array.isArray(res.data) ? res.data : []).filter((m) => m.bookingId === id));
    } catch {
      setError("We couldn't load this request.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isTeacher = request && String(request.teacherId) === user.id;
  const other = useMemo(() => {
    if (!request) return {};
    return isTeacher
      ? { name: displayName(request.studentName || request.student?.name), email: request.studentEmail || request.student?.email, id: request.studentId }
      : { name: displayName(request.teacher?.name), email: request.teacher?.email, id: request.teacherId };
  }, [request, isTeacher]);

  const slots = useMemo(
    () =>
      (request?.selectedSlots ?? [])
        .map((slot, i) => ({ ...slot, dates: slotDates(slot), key: `${slot.slotId}-${i}` }))
        // Soonest first; anything without a resolvable date goes last.
        .sort((a, b) => (a.dates?.start ?? Infinity) - (b.dates?.start ?? Infinity))
        .map((slot, index) => ({ ...slot, index })),
    [request],
  );

  const setStatus = async (status, success) => {
    setBusy(status);
    try {
      const { data } = await api.patch(`/${id}/status`, { status });
      setRequest((prev) => ({ ...prev, status: data.status }));
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
      notify.success(success);
    } catch (err) {
      notify.error(errorMessage(err, "Couldn't update the request."));
    } finally {
      setBusy("");
    }
  };

  const createMeeting = async () => {
    const slot = slots[Number(slotIndex)];
    if (!slot?.dates) {
      notify.error("That time can't be scheduled. Ask the learner to send a new request.");
      return;
    }
    setBusy("meet");
    setNeedsGoogle(false);
    try {
      const { data } = await api.post("/meet/schedule", {
        summary: `${request.skillName} with ${other.name}`,
        description: request.message || `SkillSwap session: ${request.skillName}`,
        startTime: slot.dates.start.toISOString(),
        endTime: slot.dates.end.toISOString(),
        studentEmail: request.studentEmail,
        studentId: request.studentId,
        skillName: request.skillName,
        bookingId: id,
      });
      notify.success("Google Meet link created and added to both calendars");
      setRequest((prev) => ({ ...prev, status: "accepted" }));
      setMeetings((prev) => [
        ...prev,
        { _id: data.meetingId, meetLink: data.meetLink, startTime: slot.dates.start, endTime: slot.dates.end },
      ]);
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
    } catch (err) {
      if (err.response?.data?.loginRequired) setNeedsGoogle(true);
      else notify.error(errorMessage(err, "Couldn't create the meeting."));
    } finally {
      setBusy("");
    }
  };

  // Reconnecting Google stores a fresh calendar token on the server; then retry.
  const google = useGoogleSignIn({
    onSuccess: (data) => {
      signIn(data.token);
      setNeedsGoogle(false);
      notify.success("Google connected. Create the meeting again.");
    },
    onError: () => notify.error("Google didn't connect. Please try again."),
  });

  if (error) {
    return (
      <AppPage>
        <PageIntro back={{ to: "/requests", label: "All requests" }} title="Request not found" />
        <Banner status="error" title={error} />
      </AppPage>
    );
  }

  if (!request) {
    return (
      <AppPage>
        <div aria-hidden="true" className="flex flex-col gap-4">
          <div className="h-5 w-32 animate-pulse rounded bg-ls-mist" />
          <div className="h-12 w-80 max-w-full animate-pulse rounded bg-ls-mist" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded bg-ls-mist" />
        </div>
        <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="h-64 animate-pulse rounded-ls-panel bg-ls-mist" />
          <div className="h-80 animate-pulse rounded-ls-panel bg-ls-mist" />
        </div>
        <p className="sr-only" role="status">
          Loading request
        </p>
      </AppPage>
    );
  }

  const { status } = request;
  const isPending = status === "pending";
  const isAccepted = status === "accepted";
  const isOpen = isPending || isAccepted;
  const hasMeeting = meetings.length > 0;
  const backTo = isTeacher ? "/requests" : "/requests?box=sent";
  const first = other.name?.split(" ")[0] ?? "them";
  const canSchedule = isTeacher && isOpen && slots.length > 0;

  return (
    <AppPage>
      <PageIntro
        back={{ to: backTo, label: "All requests" }}
        eyebrow={<StatusPill status={status} sent={!isTeacher} />}
        title={request.skillName || "Session request"}
        actions={
          <>
            {other.email && (
              <BrandButton to={chatPath(other.email, other.name)} variant="secondary" size="sm" icon={ChatBubbleLeftRightIcon}>
                Message {first}
              </BrandButton>
            )}
            {other.id && (
              <BrandButton to={`/users/${other.id}`} variant="ghost" size="sm">
                View profile
              </BrandButton>
            )}
          </>
        }
      >
        {isTeacher ? `${other.name} wants to learn this with you.` : `You asked ${other.name} to teach you.`}
        {request.createdAt && ` Sent ${timeAgo(request.createdAt, now)}.`}
      </PageIntro>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-12">
          {request.message && (
            <figure className="relative rounded-ls-panel bg-ls-sage px-6 py-7 sm:px-8">
              <span
                aria-hidden="true"
                className="absolute -top-3 start-6 font-display text-[64px] leading-none text-ls-primary/40 sm:start-8"
              >
                “
              </span>
              <blockquote>
                {/* Sized on the <p>: the theme sets every paragraph's size and colour. */}
                <p className="font-display text-[clamp(1.125rem,0.6vw+1rem,1.375rem)] font-medium leading-relaxed tracking-[-0.01em] text-ls-ink">
                  {request.message}
                </p>
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5 text-[14px] text-ls-ink-2">
                <Initials name={isTeacher ? other.name : displayName(user.name)} size="sm" tone="card" />
                {isTeacher ? other.name : "Your note"}
              </figcaption>
            </figure>
          )}

          <section aria-labelledby="times-title">
            <SectionHeading
              id="times-title"
              title="Proposed times"
              description={
                canSchedule && !hasMeeting
                  ? `Pick the one that suits you; the Meet link is made for it.`
                  : `${slots.length} ${slots.length === 1 ? "time" : "times"} picked by ${isTeacher ? other.name : "you"}.`
              }
            />
            <ProposedTimes slots={slots} isPicking={canSchedule} picked={slotIndex} onPick={setSlotIndex} />
          </section>

          {hasMeeting && (
            <section aria-labelledby="scheduled-title">
              <SectionHeading id="scheduled-title" title="Booked" description="On both Google Calendars." />
              <ul className="mt-5 flex flex-col gap-3">
                {meetings.map((meet) => {
                  const start = new Date(meet.startTime);
                  const ended = new Date(meet.endTime) < now;
                  return (
                    <li
                      key={meet._id}
                      className="flex flex-wrap items-center gap-4 rounded-ls-card border border-ls-primary/30 bg-ls-card p-3 shadow-ls-card"
                    >
                      <DateLeaf date={start} isActive />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold text-ls-ink">
                          {start.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                        </span>
                        <span className="block text-[14px] tabular-nums text-ls-ink-2">
                          {formatTime(meet.startTime)} – {formatTime(meet.endTime)} · Google Meet
                        </span>
                      </span>
                      {meet.meetLink && !ended && (
                        <BrandButton href={meet.meetLink} target="_blank" rel="noreferrer" size="sm" icon={VideoCameraIcon}>
                          Join<span className="sr-only"> on Google Meet (opens in a new tab)</span>
                        </BrandButton>
                      )}
                      {ended && <span className="text-[13.5px] font-medium text-ls-ink-2">Finished</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          {isTeacher ? (
            <PanelCard>
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
                {status === "rejected" ? "You declined this" : status === "cancelled" ? "Withdrawn" : "Next steps"}
              </h2>
              {status === "rejected" && (
                <p className="mt-2 text-[15px] leading-relaxed text-ls-ink-2">
                  {other.name} can send a new request if another time works.
                </p>
              )}
              {status === "cancelled" && (
                <p className="mt-2 text-[15px] leading-relaxed text-ls-ink-2">{other.name} withdrew this request.</p>
              )}
              {isOpen && (
                <ol className="mt-5 flex flex-col gap-6">
                  <Step number={1} title="Answer the request" state={isPending ? "current" : "done"}>
                    {isPending && (
                      <div className="flex gap-2">
                        <BrandButton
                          icon={CheckIcon}
                          isLoading={busy === "accepted"}
                          disabled={Boolean(busy)}
                          onClick={() => setStatus("accepted", "Request accepted. Send the Meet link next.")}
                          className="flex-1"
                        >
                          Accept
                        </BrandButton>
                        <BrandButton
                          variant="secondary"
                          icon={XMarkIcon}
                          isLoading={busy === "rejected"}
                          disabled={Boolean(busy)}
                          onClick={() => setStatus("rejected", "Request declined")}
                          className="flex-1"
                        >
                          Decline
                        </BrandButton>
                      </div>
                    )}
                  </Step>
                  <Step
                    number={2}
                    title="Send a Google Meet link"
                    state={hasMeeting ? "done" : isAccepted ? "current" : "later"}
                  >
                    <p className="text-[14.5px] leading-relaxed text-ls-ink-2">
                      {hasMeeting
                        ? `Sent. It's on your calendar and ${first}'s.`
                        : `Creates the meeting on your Google Calendar for the time you picked and invites ${first}.`}
                    </p>
                    {needsGoogle && (
                      <Banner
                        status="warning"
                        title="Connect Google Calendar"
                        description="SkillSwap needs permission to create Meet links on your calendar."
                        endContent={
                          <BrandButton variant="secondary" size="sm" onClick={google.start} isLoading={google.isPending}>
                            Connect
                          </BrandButton>
                        }
                      />
                    )}
                    {canSchedule && (
                      <BrandButton
                        variant={isAccepted && !hasMeeting ? "primary" : "secondary"}
                        icon={VideoCameraIcon}
                        isLoading={busy === "meet"}
                        disabled={Boolean(busy)}
                        onClick={createMeeting}
                        fullWidth
                      >
                        {hasMeeting ? "Send another Meet link" : "Create Meet link"}
                      </BrandButton>
                    )}
                  </Step>
                </ol>
              )}
            </PanelCard>
          ) : (
            <PanelCard>
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
                {isPending && `Waiting for ${first}`}
                {isAccepted && (hasMeeting ? "You're booked" : `${first} said yes`)}
                {status === "rejected" && `${first} can't make it`}
                {status === "cancelled" && "You withdrew this"}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ls-ink-2">
                {isPending && `${first} will accept or decline, then send a Google Meet link.`}
                {isAccepted &&
                  (hasMeeting
                    ? "The Meet link is on your Google Calendar too."
                    : `${first} will send a Google Meet link for one of your times.`)}
                {status === "rejected" && "Try another of their open times, or someone else who teaches this."}
                {status === "cancelled" && "You can send a new request any time."}
              </p>
              {isPending && (
                <BrandButton
                  variant="danger"
                  isLoading={busy === "cancelled"}
                  onClick={() => setStatus("cancelled", "Request withdrawn")}
                  fullWidth
                  className="mt-5"
                >
                  Withdraw request
                </BrandButton>
              )}
              {(status === "rejected" || status === "cancelled") && (
                <BrandButton to="/" variant="secondary" fullWidth className="mt-5">
                  Find someone else
                </BrandButton>
              )}
            </PanelCard>
          )}

          <PanelCard className="flex items-center gap-4">
            <Initials name={other.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold text-ls-ink">{other.name}</p>
              <p className="text-[14px] text-ls-ink-2">{isTeacher ? "Learner" : "Teacher"}</p>
            </div>
            {other.id && (
              <Link to={`/users/${other.id}`} className="text-[14.5px] font-semibold text-ls-primary hover:underline">
                Profile<span className="sr-only"> of {other.name}</span>
              </Link>
            )}
          </PanelCard>
        </aside>
      </div>
    </AppPage>
  );
}
