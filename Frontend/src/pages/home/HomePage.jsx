import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, ArrowLink, SectionHeading } from "../../components/brand/AppPage";
import PersonCard from "../../components/profile/PersonCard";
import { TOPICS } from "../../components/skills/topics";
import { describeMeeting } from "../../components/layout/useNavSummary";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { firstName } from "../../lib/session";
import { formatLongDate } from "../../lib/time";
import api from "../../services/api";
import WaitingOnYou from "./WaitingOnYou";
import WeekAhead from "./WeekAhead";

const WEEK_MS = 7 * 24 * 60 * 60_000;
const BROWSE_TOPICS = TOPICS.filter((topic) => topic !== "Other");

// Onboarding topics are kept locally; they count as interests when explaining a match.
function storedTopics(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function greeting(now) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** One sentence about the week; waiting requests are the highlighted, linked part. */
function WeekSummary({ sessionsThisWeek, pending }) {
  const booked =
    sessionsThisWeek > 0
      ? `You have ${plural(sessionsThisWeek, "session", "sessions")} in the next seven days`
      : "Nothing is booked for the next seven days";

  if (pending > 0) {
    return (
      <>
        {booked}, and{" "}
        <Link
          to="/requests"
          className="rounded-[3px] bg-ls-highlight px-1 font-semibold text-ls-on-highlight [box-decoration-break:clone] hover:underline"
        >
          {plural(pending, "request is", "requests are")} waiting on you
        </Link>
        .
      </>
    );
  }
  return sessionsThisWeek > 0 ? `${booked}.` : `${booked}. Here are people you could swap with.`;
}

const peopleGrid = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4";

function PeopleSkeleton() {
  return (
    <div aria-hidden="true" className={cn("mt-5", peopleGrid)}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-[300px] animate-pulse rounded-ls-card bg-ls-mist" />
      ))}
    </div>
  );
}

/** No matches yet: the deep panel from the landing page, pointing at the two things that create matches. */
function NoMatches() {
  return (
    <div className="relative mt-5 overflow-hidden rounded-ls-panel bg-ls-deep px-6 py-10 text-ls-on-deep sm:px-10 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(95_204_168/0.28),transparent)]"
      />
      <p className="relative max-w-[30ch] font-display text-[clamp(1.5rem,1.2vw+1rem,2rem)] font-semibold leading-tight tracking-[-0.025em] text-ls-on-deep">
        Tell us what you know and what you&apos;re after.
      </p>
      <p className="relative mt-3 max-w-[52ch] text-[16px] leading-relaxed text-ls-on-deep-2">
        Matches come from your skills: people who teach what you want to learn, or want to learn what you teach.
      </p>
      <div className="relative mt-7 flex flex-wrap gap-3">
        <Link
          to="/app?add=teach"
          className="inline-flex h-11 items-center rounded-ls-control bg-brand-mint px-5 text-[15px] font-semibold text-brand-deep transition-[filter] hover:brightness-105"
        >
          Add a skill you can teach
        </Link>
        <Link
          to="/app?add=learn"
          className="inline-flex h-11 items-center rounded-ls-control border border-brand-line-on-deep px-5 text-[15px] font-semibold text-ls-on-deep transition-colors hover:bg-white/[0.06]"
        >
          Add something to learn
        </Link>
      </div>
    </div>
  );
}

function NoResults({ onClear }) {
  return (
    <div className="mt-5 flex flex-col items-start gap-4 rounded-ls-panel border border-dashed border-ls-line px-6 py-10 sm:px-10">
      <MagnifyingGlassIcon aria-hidden="true" className="size-7 text-ls-ink-2" />
      <div>
        <p className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">No one matches that yet</p>
        <p className="mt-1 text-[15px] text-ls-ink-2">Try a broader topic or a different spelling, or pick one below.</p>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex h-10 items-center rounded-ls-control border border-ls-line bg-ls-card px-4 text-[15px] font-semibold text-ls-ink transition-colors hover:border-ls-ink-2/50"
      >
        Back to your matches
      </button>
    </div>
  );
}

function BrowseTopics({ active, onPick }) {
  return (
    <section aria-labelledby="topics-title">
      <SectionHeading id="topics-title" title="Browse by topic" />
      <ul className="mt-4 flex flex-wrap gap-2">
        {BROWSE_TOPICS.map((topic) => {
          const isActive = active?.toLowerCase() === topic.toLowerCase();
          return (
            <li key={topic}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onPick(isActive ? "" : topic)}
                className={cn(
                  "h-10 rounded-full border px-4 text-[14.5px] font-medium transition-colors",
                  isActive
                    ? "border-ls-primary bg-ls-primary text-ls-on-primary"
                    : "border-ls-line bg-ls-card text-ls-ink hover:border-ls-primary/50 hover:bg-ls-sage",
                )}
              >
                {topic}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Discover, the signed-in home: a greeting with the week in one sentence, the
 * next seven days, requests waiting on you, and people to swap with. With
 * ?q= it becomes search results (the side panel's search box sets it).
 */
export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const urlQuery = params.get("q")?.trim() ?? "";
  const [now] = useState(() => new Date());

  const [recommendations, setRecommendations] = useState([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(true);
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [overview, setOverview] = useState(null);

  // Recommendations: ids from the matcher, then each person's card details.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get(`/recommendations/${user.id}`);
        const people = await Promise.all(
          (data.recommendations ?? []).map((id) =>
            api.get(`/getdetails/${id}`).then((r) => r.data).catch(() => null),
          ),
        );
        if (!cancelled) setRecommendations(people.filter(Boolean));
      } catch {
        if (!cancelled) setRecommendations([]);
      } finally {
        if (!cancelled) setIsLoadingRecs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  // The week, waiting requests and the skill names that explain matches, loaded together.
  // Each part falls back quietly on its own.
  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      api.get("/meet/my-calendar"),
      api.get(`/teacher/${user.id}`),
      api.get("/getcanteachskills"),
      api.get("/gettolearnskills"),
      api.get(`/getavailability/${user.id}`),
    ]).then(([meetings, received, teach, learn, availability]) => {
      if (cancelled) return;
      const ok = (r) => r.status === "fulfilled";
      const started = new Date();
      const sessions = (ok(meetings) && Array.isArray(meetings.value.data) ? meetings.value.data : [])
        .filter((m) => m.status !== "cancelled" && new Date(m.endTime) > started)
        .map((m) => describeMeeting(m, user.id))
        .sort((a, b) => a.start - b.start);
      const pending = (ok(received) && Array.isArray(received.value.data) ? received.value.data : [])
        .filter((r) => r.status === "pending")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setOverview({
        sessions,
        pending,
        availability: ok(availability) ? availability.value.data?.data?.availability ?? [] : [],
        // A 404 from /getavailability means no open times are set yet.
        hasAvailability: ok(availability),
        teachNames: ok(teach) ? (teach.value.data.canTeach ?? []).map((s) => s.skill) : [],
        learnNames: [
          ...(ok(learn) ? (learn.value.data.toLearn ?? []).map((s) => s.skill) : []),
          ...storedTopics("toLearnPreferences"),
        ],
      });
    });
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const search = useCallback(async (term) => {
    setIsSearching(true);
    setSearchError("");
    try {
      const { data } = await api.get("/search", { params: { query: term } });
      setResults(data.results ?? []);
    } catch {
      setSearchError("Search isn't working right now. Please try again.");
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (urlQuery) search(urlQuery);
    else setResults([]);
  }, [urlQuery, search]);

  const runSearch = (term) => {
    const trimmed = term.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  const isSearchMode = urlQuery !== "";
  const people = isSearchMode ? results : recommendations;
  const isLoadingPeople = isSearchMode ? isSearching : isLoadingRecs;
  const sessionsThisWeek = (overview?.sessions ?? []).filter((s) => s.start - now < WEEK_MS).length;

  const peopleList = isLoadingPeople ? (
    <PeopleSkeleton />
  ) : people.length > 0 ? (
    <ul className={cn("mt-5", peopleGrid)}>
      {people.map((person) => (
        <li key={person.userId || person._id}>
          <PersonCard person={person} myLearn={overview?.learnNames} myTeach={overview?.teachNames} />
        </li>
      ))}
    </ul>
  ) : isSearchMode ? (
    !searchError && <NoResults onClear={() => runSearch("")} />
  ) : (
    <NoMatches />
  );

  return (
    <AppPage>
      {isSearchMode ? (
        <>
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[14px] font-medium text-ls-ink-2">Search</p>
              <h1 className="mt-2 font-display text-[clamp(2rem,1.6vw+1.4rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ls-ink">
                Results for “{urlQuery}”
              </h1>
              <p aria-live="polite" className="mt-2 text-[16px] text-ls-ink-2">
                {isSearching ? "Searching…" : `${plural(results.length, "person", "people")} found`}
              </p>
            </div>
            <BrandButton to="/" variant="secondary" size="sm" icon={XMarkIcon}>
              Clear search
            </BrandButton>
          </header>

          <section aria-label="Results">
            {searchError && <Banner status="error" title={searchError} />}
            {peopleList}
          </section>
        </>
      ) : (
        <>
          <header>
            <p className="text-[14px] font-medium text-ls-ink-2">{formatLongDate(now)}</p>
            <h1 className="mt-2 font-display text-[clamp(2.25rem,2vw+1.5rem,3.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ls-ink">
              {greeting(now)}
              {user?.name ? `, ${firstName(user.name)}` : ""}.
            </h1>
            <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ls-ink-2 sm:text-[18px]">
              {overview ? (
                <WeekSummary sessionsThisWeek={sessionsThisWeek} pending={overview.pending.length} />
              ) : (
                <span className="inline-block h-[1em] w-72 max-w-full animate-pulse rounded bg-ls-mist align-middle" />
              )}
            </p>
          </header>

          <WeekAhead
            sessions={overview?.sessions ?? []}
            availability={overview?.availability ?? []}
            hasAvailability={overview?.hasAvailability ?? true}
            isLoading={!overview}
            now={now}
          />

          <WaitingOnYou requests={overview?.pending ?? []} />

          <section aria-labelledby="people-title">
            <SectionHeading
              id="people-title"
              title="People for you"
              description="They teach what you want to learn, or want to learn what you teach."
              action={
                <ArrowLink to="/app">Improve your matches</ArrowLink>
              }
            />
            {peopleList}
          </section>
        </>
      )}

      <BrowseTopics active={urlQuery} onPick={runSearch} />
    </AppPage>
  );
}
