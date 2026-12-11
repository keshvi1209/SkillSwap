import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, PageIntro } from "../../components/brand/AppPage";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import api from "../../services/api";
import TabList from "../landing/TabList";
import AgendaList from "./AgendaList";
import MonthGrid from "./MonthGrid";
import SessionDialog from "./SessionDialog";
import WeekGrid from "./WeekGrid";
import { DAY_MS, TONE, addDays, hourRange, openMinutesPerWeek, startOfWeek, toEvent } from "./scheduleData";

const VIEWS = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "list", label: "List" },
];

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Phones get the list: seven time columns don't fit.
const defaultView = () => (window.matchMedia("(max-width: 767.98px)").matches ? "list" : "week");

function rangeLabel(view, anchor, days) {
  if (view === "month") return anchor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const format = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
  return format.formatRange(days[0], days[6]);
}

function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] text-ls-ink-2">
      {[TONE.teaching, TONE.learning, TONE.open].map((tone) => (
        <li key={tone.label} className="flex items-center gap-2">
          <span aria-hidden="true" className={cn("h-3.5 w-5 rounded-[4px]", tone.block)} />
          {tone.label}
        </li>
      ))}
    </ul>
  );
}

/** One sentence: what's booked this week and how much open time is left for learners. */
function Summary({ sessionsThisWeek, openMinutes, hasAvailability }) {
  const booked =
    sessionsThisWeek > 0
      ? `${plural(sessionsThisWeek, "session", "sessions")} this week`
      : "Nothing booked this week";
  if (!hasAvailability || openMinutes === 0) {
    return (
      <>
        {booked}. You have no open times, so learners can&apos;t book you.{" "}
        <Link to="/availability" className="font-semibold text-ls-primary underline-offset-4 hover:underline">
          Set your open times
        </Link>
      </>
    );
  }
  const hours = Math.round((openMinutes / 60) * 10) / 10;
  return `${booked}, and ${plural(hours, "open hour", "open hours")} a week that learners can book.`;
}

/**
 * Schedule: your sessions against your open times, by week, month or as a list.
 * Sessions open a ticket with Join, Message and the person's profile.
 */
export default function SchedulePage() {
  const { user } = useAuth();
  const [now] = useState(() => new Date());
  const [view, setView] = useState(defaultView);
  const [anchor, setAnchor] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [hasAvailability, setHasAvailability] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([api.get("/meet/my-calendar"), api.get(`/getavailability/${user.id}`)]).then(([meetings, open]) => {
      if (cancelled) return;
      if (meetings.status === "fulfilled") {
        const list = Array.isArray(meetings.value.data) ? meetings.value.data : [];
        setEvents(list.filter((m) => m.status !== "cancelled").map((m) => toEvent(m, user.id)));
      } else {
        setError("We couldn't load your calendar.");
      }
      // A 404 means no open times are set yet.
      setHasAvailability(open.status === "fulfilled");
      setAvailability(open.status === "fulfilled" ? open.value.data?.data?.availability ?? [] : []);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const weekStart = startOfWeek(anchor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const thisWeek = startOfWeek(now);
  const sessionsThisWeek = events.filter((e) => e.start >= thisWeek && e.start - thisWeek < 7 * DAY_MS).length;

  const step = (direction) =>
    setAnchor((prev) =>
      view === "month"
        ? new Date(prev.getFullYear(), prev.getMonth() + direction, 1)
        : addDays(prev, 7 * direction),
    );

  return (
    <AppPage>
      <PageIntro
        eyebrow="Swaps"
        title="Schedule"
        actions={
          <BrandButton to="/availability" variant="secondary" size="sm">
            Edit open times
          </BrandButton>
        }
      >
        {isLoading ? (
          <span className="inline-block h-[1em] w-72 max-w-full animate-pulse rounded bg-ls-mist align-middle" />
        ) : (
          <Summary
            sessionsThisWeek={sessionsThisWeek}
            openMinutes={openMinutesPerWeek(availability)}
            hasAvailability={hasAvailability}
          />
        )}
      </PageIntro>

      <section aria-label="Calendar" className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <BrandButton variant="secondary" size="sm" onClick={() => setAnchor(new Date())}>
              Today
            </BrandButton>
            <div className="flex">
              <button
                type="button"
                onClick={() => step(-1)}
                className="flex size-9 items-center justify-center rounded-full text-ls-ink-2 transition-colors hover:bg-ls-mist hover:text-ls-ink"
              >
                <ChevronLeftIcon aria-hidden="true" className="size-5" />
                <span className="sr-only">Previous {view === "month" ? "month" : "week"}</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="flex size-9 items-center justify-center rounded-full text-ls-ink-2 transition-colors hover:bg-ls-mist hover:text-ls-ink"
              >
                <ChevronRightIcon aria-hidden="true" className="size-5" />
                <span className="sr-only">Next {view === "month" ? "month" : "week"}</span>
              </button>
            </div>
            <h2 aria-live="polite" className="ms-1 font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">
              {rangeLabel(view, anchor, days)}
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Legend />
            <TabList
              items={VIEWS}
              active={view}
              onChange={setView}
              label="Calendar view"
              idPrefix="schedule"
              panelId="schedule-panel"
            />
          </div>
        </div>

        {error && <Banner status="error" title={error} />}

        <div role="tabpanel" id="schedule-panel" aria-labelledby={`schedule-tab-${view}`}>
          {isLoading ? (
            <div aria-hidden="true" className="h-[560px] animate-pulse rounded-ls-panel bg-ls-mist" />
          ) : view === "week" ? (
            <WeekGrid
              days={days}
              events={events}
              availability={availability}
              range={hourRange(days, events, availability)}
              now={now}
              onSelect={setSelected}
            />
          ) : view === "month" ? (
            <MonthGrid
              month={anchor}
              events={events}
              availability={availability}
              now={now}
              onSelect={setSelected}
              onOpenDay={(date) => {
                setAnchor(date);
                setView(defaultView());
              }}
            />
          ) : (
            <AgendaList days={days} events={events} availability={availability} now={now} onSelect={setSelected} />
          )}
        </div>
      </section>

      <SessionDialog event={selected} onClose={() => setSelected(null)} now={now} />
    </AppPage>
  );
}
