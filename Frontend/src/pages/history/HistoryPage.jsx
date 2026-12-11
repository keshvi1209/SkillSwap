import { useEffect, useMemo, useState } from "react";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, PageIntro, SectionHeading } from "../../components/brand/AppPage";
import WriteReviewDialog from "../../components/reviews/WriteReviewDialog";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import TabList from "../landing/TabList";
import SessionDialog from "../schedule/SessionDialog";
import { toEvent } from "../schedule/scheduleData";
import GiveAndTake from "./GiveAndTake";
import NextUp from "./NextUp";
import SessionRow from "./SessionRow";
import { groupByMonth, plural } from "./sessionsData";

const PAGE_SIZE = 10;

/** The current time, refreshed every half minute so countdowns and "now" stay right. */
function useNow(interval = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

function Intro({ isLoading, upcoming, past }) {
  if (isLoading) {
    return <span className="inline-block h-[1em] w-72 max-w-full animate-pulse rounded bg-ls-mist align-middle" />;
  }
  if (upcoming === 0 && past === 0) {
    return "Your sessions land here once a teacher sends a Meet link for an accepted request.";
  }
  const ahead = upcoming ? `${plural(upcoming, "session", "sessions")} coming up` : "Nothing coming up";
  return `${ahead}, and ${plural(past, "finished session", "finished sessions")} so far.`;
}

function Placeholder({ className }) {
  return <div className={`animate-pulse rounded-ls-panel bg-ls-mist ${className}`} />;
}

/**
 * Sessions: the record of swaps. The next session on a big ticket, how much
 * you've taught against learned, what else is booked, and a month-by-month log
 * of finished sessions where you can rate the people who taught you.
 */
export default function SessionsPage() {
  const { user } = useAuth();
  const now = useNow();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(PAGE_SIZE);
  // teacher id → your review ({ rating }), null if you haven't written one; missing while unknown.
  const [reviews, setReviews] = useState({});
  const [reviewing, setReviewing] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/meet/my-calendar")
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setEvents(list.filter((m) => m.status !== "cancelled").map((m) => toEvent(m, user.id)));
      })
      .catch(() => !cancelled && setError("We couldn't load your sessions."))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const { upcoming, past } = useMemo(
    () => ({
      // Soonest first for what's coming; most recent first for what's done.
      upcoming: events.filter((e) => e.end >= now).sort((a, b) => a.start - b.start),
      past: events.filter((e) => e.end < now).sort((a, b) => b.start - a.start),
    }),
    [events, now],
  );

  // Whether you've reviewed each person who taught you. One review per teacher.
  const teacherIds = useMemo(
    () => [...new Set(past.filter((e) => !e.teaching && e.other.id).map((e) => String(e.other.id)))],
    [past],
  );
  const teacherKey = teacherIds.join(",");
  useEffect(() => {
    const missing = teacherKey ? teacherKey.split(",") : [];
    if (missing.length === 0) return;
    let cancelled = false;
    Promise.allSettled(missing.map((id) => api.get(`/feedback/${id}`))).then((results) => {
      if (cancelled) return;
      const found = {};
      results.forEach((result, i) => {
        const list = result.status === "fulfilled" ? result.value.data?.feedbacks ?? [] : [];
        const mine = list.find((f) => String(f.student?._id ?? f.student) === String(user.id));
        // If loading failed, offer the button anyway: posting tells us if it's a duplicate.
        found[missing[i]] = mine ? { rating: mine.rating } : null;
      });
      setReviews((prev) => ({ ...found, ...prev }));
    });
    return () => {
      cancelled = true;
    };
  }, [teacherKey, user.id]);

  const [next, ...later] = upcoming;
  const filtered = past.filter((e) => filter === "all" || (filter === "taught" ? e.teaching : !e.teaching));
  const groups = groupByMonth(filtered.slice(0, shown));
  const toReview = teacherIds.filter((id) => reviews[id] === null).length;

  const countLabel = (text, count) => (
    <span className="inline-flex items-center gap-2">
      {text}
      <span className="text-[13px] tabular-nums text-ls-ink-2">{count}</span>
    </span>
  );
  const filters = [
    { id: "all", label: countLabel("All", past.length) },
    { id: "taught", label: countLabel("Taught", past.filter((e) => e.teaching).length) },
    { id: "learned", label: countLabel("Learned", past.filter((e) => !e.teaching).length) },
  ];

  return (
    <AppPage>
      <PageIntro
        eyebrow="Swaps"
        title="Sessions"
        actions={
          <BrandButton to="/schedule" variant="secondary" size="sm" icon={CalendarDaysIcon}>
            Open calendar
          </BrandButton>
        }
      >
        <Intro isLoading={isLoading} upcoming={upcoming.length} past={past.length} />
      </PageIntro>

      {error ? (
        <Banner status="error" title={error} />
      ) : isLoading ? (
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Placeholder className="h-[280px]" />
            <Placeholder className="h-[280px]" />
          </div>
          <Placeholder className="h-20" />
          <Placeholder className="h-20" />
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <NextUp event={next} now={now} onOpen={setSelected} />
            <GiveAndTake past={past} />
          </div>

          {later.length > 0 && (
            <section aria-labelledby="later-heading" className="flex flex-col gap-5">
              <SectionHeading id="later-heading" title="Also coming up" description="Soonest first." />
              <ul className="flex flex-col gap-2.5">
                {later.map((event) => (
                  <SessionRow key={event.id} event={event} now={now} onOpen={setSelected} />
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="past-heading" className="flex flex-col gap-5">
            <SectionHeading
              id="past-heading"
              title="Past sessions"
              description={
                past.length === 0
                  ? undefined
                  : toReview > 0
                    ? `${plural(toReview, "teacher is", "teachers are")} waiting for your review. Reviews help the next learner choose.`
                    : "Most recent first."
              }
            />
            {past.length === 0 ? (
              <p className="rounded-ls-card border border-dashed border-ls-line px-6 py-10 text-center text-[15px] text-ls-ink-2">
                Finished sessions collect here, with a place to rate the people who taught you.
              </p>
            ) : (
              <>
                <TabList
                  items={filters}
                  active={filter}
                  onChange={(id) => {
                    setFilter(id);
                    setShown(PAGE_SIZE);
                  }}
                  label="Show past sessions"
                  idPrefix="past"
                  panelId="past-panel"
                />
                <div id="past-panel" role="tabpanel" aria-labelledby={`past-tab-${filter}`} className="flex flex-col gap-8">
                  {filtered.length === 0 ? (
                    <p className="text-[15px] text-ls-ink-2">
                      {filter === "taught" ? "You haven't taught a session yet." : "You haven't learned in a session yet."}
                    </p>
                  ) : (
                    groups.map((group) => (
                      <div key={group.key}>
                        <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">
                          {group.label}
                        </h3>
                        <ul className="flex flex-col gap-2.5">
                          {group.events.map((event) => (
                            <SessionRow
                              key={event.id}
                              event={event}
                              now={now}
                              isPast
                              review={event.other.id ? reviews[String(event.other.id)] : undefined}
                              onOpen={setSelected}
                              onReview={setReviewing}
                            />
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                  {filtered.length > shown && (
                    <BrandButton variant="secondary" className="self-start" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                      Show {Math.min(PAGE_SIZE, filtered.length - shown)} more
                    </BrandButton>
                  )}
                </div>
              </>
            )}
          </section>
        </>
      )}

      <SessionDialog event={selected} onClose={() => setSelected(null)} now={now} />
      <WriteReviewDialog
        teacher={reviewing ? { id: reviewing.other.id, name: reviewing.other.name || "your teacher" } : null}
        skill={reviewing?.skill}
        onClose={() => setReviewing(null)}
        onPosted={(review) => setReviews((prev) => ({ ...prev, [String(reviewing.other.id)]: review }))}
      />
    </AppPage>
  );
}
