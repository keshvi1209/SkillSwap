import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PlusIcon } from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, PageIntro, SectionHeading } from "../../components/brand/AppPage";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { WEEKDAYS, minutesOf } from "../../lib/time";
import api from "../../services/api";
import AddSkillDialog from "./AddSkillDialog";
import { AddTile, LearnCard, TeachCard } from "./MySkillCards";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const formatHours = (minutes) => String(Math.round((minutes / 60) * 10) / 10);

/** Minutes open per weekday, from /getavailability. */
function openWeek(availability = []) {
  return WEEKDAYS.map((day) => {
    const slots = availability.find((d) => d.day === day)?.slots ?? [];
    const minutes = slots.reduce(
      (sum, s) => sum + Math.max(0, minutesOf(s.endTime24) - minutesOf(s.startTime24)),
      0,
    );
    return { day, minutes };
  });
}

function Intro({ isLoading, teach, learn }) {
  if (isLoading) {
    return <span className="inline-block h-[1em] w-72 max-w-full animate-pulse rounded bg-ls-mist align-middle" />;
  }
  if (teach === 0 && learn === 0) {
    return "Add what you can teach and what you want to learn. Your matches come from both lists.";
  }
  const teaching = teach ? `You teach ${plural(teach, "skill", "skills")}` : "You don't teach anything yet";
  const learning = learn ? `want to learn ${plural(learn, "thing", "things")}` : "haven't said what you want to learn";
  return `${teaching} and ${learning}. Your matches come from both lists.`;
}

/**
 * Open times as a strip of seven days. Learners book teaching skills from
 * these, so with skills but no times it turns highlighter yellow.
 */
function OpenTimes({ week, hasTeaching }) {
  if (week === null) return <div className="h-[92px] animate-pulse rounded-ls-card bg-ls-mist" />;
  const openDays = week.filter((d) => d.minutes > 0);
  const total = week.reduce((sum, d) => sum + d.minutes, 0);
  const blocked = hasTeaching && openDays.length === 0;

  return (
    <section
      aria-labelledby="open-times-heading"
      className={cn(
        "flex flex-col gap-4 rounded-ls-card p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-8",
        blocked ? "bg-ls-highlight text-ls-on-highlight" : "border border-ls-line bg-ls-card shadow-ls-card",
      )}
    >
      <div className="min-w-0 flex-1">
        <h2 id="open-times-heading" className={cn("text-[16px] font-semibold", blocked ? "text-ls-on-highlight" : "text-ls-ink")}>
          {blocked ? "Learners can't book you yet" : "Your open times"}
        </h2>
        <p className={cn("mt-0.5 text-[14.5px]", blocked ? "text-ls-on-highlight/80" : "text-ls-ink-2")}>
          {blocked
            ? "Set the hours you're free each week, and learners can book your skills in them."
            : openDays.length
              ? `Learners book your teaching skills in these: ${plural(openDays.length, "day", "days")}, ${formatHours(total)} hours a week.`
              : "Set the hours you're free each week. Learners book your teaching skills in them."}
        </p>
      </div>
      {!blocked && (
        <ol aria-label="Open hours by day" className="grid grid-cols-7 gap-1.5 lg:w-[400px]">
          {week.map(({ day, minutes }) => (
            <li
              key={day}
              className={cn(
                "flex flex-col items-center rounded-[8px] py-1.5",
                minutes > 0 ? "bg-ls-sage text-ls-primary" : "bg-ls-mist text-ls-ink-2/70",
              )}
            >
              <span aria-hidden="true" className="text-[12px] font-semibold">
                {day.slice(0, 3)}
              </span>
              <span aria-hidden="true" className="text-[13px] font-medium tabular-nums">
                {minutes > 0 ? `${formatHours(minutes)}h` : "–"}
              </span>
              <span className="sr-only">
                {day}: {minutes > 0 ? `${formatHours(minutes)} hours` : "not open"}
              </span>
            </li>
          ))}
        </ol>
      )}
      <BrandButton to="/availability" size="sm" variant={blocked ? "primary" : "secondary"} className="self-start lg:self-center">
        {openDays.length ? "Edit open times" : "Set open times"}
      </BrandButton>
    </section>
  );
}

function EmptyColumn({ title, text, label, onAdd }) {
  return (
    <div className="flex flex-col items-start rounded-ls-card border-2 border-dashed border-ls-line p-6">
      <p className="font-display text-[19px] font-semibold tracking-[-0.01em] text-ls-ink">{title}</p>
      <p className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ls-ink-2">{text}</p>
      <BrandButton icon={PlusIcon} size="sm" className="mt-5" onClick={onAdd}>
        {label}
      </BrandButton>
    </div>
  );
}

function Count({ n }) {
  return (
    <span className="rounded-full bg-ls-mist px-2 text-[13px] font-semibold leading-6 tabular-nums text-ls-ink-2">{n}</span>
  );
}

/**
 * My skills: the two halves of a swap side by side, what you teach and what
 * you want to learn, with your open times above (learners book from them).
 */
export default function MySkillsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const addParam = params.get("add");
  const [adding, setAdding] = useState(addParam === "teach" || addParam === "learn" ? addParam : null);
  const [teaching, setTeaching] = useState([]);
  const [learning, setLearning] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [week, setWeek] = useState(null);
  const learnRef = useRef(null);

  // The New menu links here with ?add=…; open the form even if we're already on the page.
  useEffect(() => {
    if (addParam === "teach" || addParam === "learn") setAdding(addParam);
  }, [addParam]);

  const load = useCallback(async () => {
    const [teach, learn] = await Promise.allSettled([api.get("/getcanteachskills"), api.get("/gettolearnskills")]);
    if (teach.status === "fulfilled") setTeaching(teach.value.data?.canTeach ?? []);
    if (learn.status === "fulfilled") setLearning(learn.value.data?.toLearn ?? []);
    setError(
      teach.status === "rejected" || learn.status === "rejected"
        ? "Some of your skills couldn't be loaded. Refresh to try again."
        : "",
    );
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
    api
      .get(`/getavailability/${user.id}`)
      .then(({ data }) => setWeek(openWeek(data?.data?.availability)))
      .catch(() => setWeek(openWeek([])));
  }, [load, user.id]);

  // Older links used ?tab=learn; bring that list into view.
  useEffect(() => {
    if (!isLoading && params.get("tab") === "learn") learnRef.current?.scrollIntoView({ block: "start" });
  }, [isLoading, params]);

  const closeAdd = () => {
    setAdding(null);
    if (params.has("add")) {
      params.delete("add");
      setParams(params, { replace: true });
    }
  };

  return (
    <AppPage>
      <PageIntro
        eyebrow="You"
        title="My skills"
        actions={
          <>
            <BrandButton variant="secondary" size="sm" icon={PlusIcon} onClick={() => setAdding("learn")}>
              Something to learn
            </BrandButton>
            <BrandButton size="sm" icon={PlusIcon} onClick={() => setAdding("teach")}>
              A skill you teach
            </BrandButton>
          </>
        }
      >
        <Intro isLoading={isLoading} teach={teaching.length} learn={learning.length} />
      </PageIntro>

      <OpenTimes week={week} hasTeaching={teaching.length > 0} />

      {error && <Banner status="warning" title={error} />}

      <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-10">
        <section aria-labelledby="teach-heading" className="flex flex-col gap-5">
          <SectionHeading id="teach-heading" title="I can teach" description="Learners find these on your profile and book them.">
            {!isLoading && <Count n={teaching.length} />}
          </SectionHeading>
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="h-64 animate-pulse rounded-ls-card bg-ls-mist" />
              <div className="h-64 animate-pulse rounded-ls-card bg-ls-mist" />
            </div>
          ) : teaching.length === 0 ? (
            <EmptyColumn
              title="What could you teach?"
              text="Anything you're good at counts: a language, an instrument, a spreadsheet trick, how to cook dal."
              label="Add a skill you teach"
              onAdd={() => setAdding("teach")}
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {teaching.map((skill) => (
                <TeachCard key={skill._id} skill={skill} editTo={`/skills/${skill._id}/edit`} profileTo={`/users/${user.id}`} />
              ))}
              <AddTile label="Add a skill you teach" onClick={() => setAdding("teach")} className="min-h-40" />
            </ul>
          )}
        </section>

        <section ref={learnRef} aria-labelledby="learn-heading" className="flex scroll-mt-6 flex-col gap-5">
          <SectionHeading id="learn-heading" title="I want to learn" description="We find people who teach these.">
            {!isLoading && <Count n={learning.length} />}
          </SectionHeading>
          {isLoading ? (
            <div className="flex flex-col gap-3">
              <div className="h-28 animate-pulse rounded-ls-card bg-ls-mist" />
              <div className="h-28 animate-pulse rounded-ls-card bg-ls-mist" />
            </div>
          ) : learning.length === 0 ? (
            <EmptyColumn
              title="What do you want to learn?"
              text="Add it and we'll point you to people who teach it, and rank your matches by it."
              label="Add something to learn"
              onAdd={() => setAdding("learn")}
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {learning.map((skill) => (
                <LearnCard key={skill._id} skill={skill} />
              ))}
              <AddTile label="Add something to learn" onClick={() => setAdding("learn")} />
            </ul>
          )}
        </section>
      </div>

      <AddSkillDialog kind={adding} onClose={closeAdd} onSaved={load} />
    </AppPage>
  );
}
