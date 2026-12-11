import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  BanknotesIcon,
  BeakerIcon,
  CakeIcon,
  CalculatorIcon,
  CameraIcon,
  CheckIcon,
  CodeBracketIcon,
  EllipsisHorizontalIcon,
  LanguageIcon,
  MegaphoneIcon,
  MusicalNoteIcon,
  PaintBrushIcon,
  PencilIcon,
  SparklesIcon,
  SunIcon,
  SwatchIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import BrandButton from "../../components/brand/BrandButton";
import ThemeToggle from "../../components/theme/ThemeToggle";
import { TOPICS } from "../../components/skills/topics";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { errorMessage, useNotify } from "../../lib/notify";
import { firstName } from "../../lib/session";
import api from "../../services/api";

const steps = {
  learn: {
    number: 1,
    storageKey: "toLearnPreferences",
    endpoint: "tolearnpreferences",
    responseKey: "toLearnPreferences",
    title: "What do you want to learn?",
    subtitle: "Pick as many as you like. Discover will show you people who teach them.",
    next: "/teach",
  },
  teach: {
    number: 2,
    storageKey: "canTeachPreferences",
    endpoint: "canteachpreferences",
    responseKey: "canTeachPreferences",
    title: "What could you teach?",
    subtitle: "Everyone knows something worth sharing. Pick what you'd be happy to show someone.",
    next: "/",
  },
};

/** An icon and a few examples per topic, so each choice is easy to recognise. */
const TOPIC_INFO = {
  Art: { icon: PaintBrushIcon, examples: "Drawing, painting, crafts" },
  Cooking: { icon: CakeIcon, examples: "Recipes, baking, techniques" },
  Dancing: { icon: SparklesIcon, examples: "Salsa, hip-hop, classical" },
  Design: { icon: SwatchIcon, examples: "UI, graphics, interiors" },
  Finance: { icon: BanknotesIcon, examples: "Budgeting, saving, taxes" },
  Languages: { icon: LanguageIcon, examples: "Spanish, Hindi, sign language" },
  Mathematics: { icon: CalculatorIcon, examples: "School maths to statistics" },
  Music: { icon: MusicalNoteIcon, examples: "Instruments, singing, theory" },
  Photography: { icon: CameraIcon, examples: "Cameras, phones, editing" },
  Programming: { icon: CodeBracketIcon, examples: "Web, apps, data" },
  "Public Speaking": { icon: MegaphoneIcon, examples: "Talks, interviews, confidence" },
  Science: { icon: BeakerIcon, examples: "Physics, chemistry, biology" },
  Sports: { icon: TrophyIcon, examples: "Football, tennis, fitness" },
  Writing: { icon: PencilIcon, examples: "Essays, fiction, copywriting" },
  Yoga: { icon: SunIcon, examples: "Poses, breathing, mobility" },
  Other: { icon: EllipsisHorizontalIcon, label: "Something else", examples: "Anything not listed here" },
};

const readStored = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const topicLabel = (topic) => TOPIC_INFO[topic]?.label ?? topic;

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-mint text-brand-deep">
        <ArrowsRightLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
      </span>
      <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-brand-on-deep">SkillSwap</span>
    </span>
  );
}

/** The three setup steps; the account step is always done by the time you're here. */
function Progress({ current }) {
  const items = [
    { label: "Create your account", number: 0 },
    { label: "What you want to learn", number: 1 },
    { label: "What you could teach", number: 2 },
  ];
  return (
    <ol className="flex flex-col gap-1">
      {items.map(({ label, number }) => {
        const done = number < current;
        const active = number === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px]",
              active ? "bg-brand-deep-raised font-semibold text-brand-on-deep" : "text-brand-on-deep-2",
            )}
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                done
                  ? "bg-brand-mint text-brand-deep"
                  : active
                    ? "border-2 border-brand-mint text-brand-on-deep"
                    : "border border-brand-line-on-deep",
              )}
            >
              {done ? <CheckIcon aria-hidden="true" className="size-4" strokeWidth={2.5} /> : number + 1}
            </span>
            {label}
            {done && <span className="sr-only">(done)</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** What you've picked so far, across both steps. */
function Picks({ label, topics }) {
  return (
    <div>
      <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-on-deep-2">{label}</p>
      {topics.length ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <li key={t} className="rounded-full bg-brand-deep-raised px-2.5 py-1 text-[13px] font-medium text-brand-on-deep">
              {topicLabel(t)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1.5 text-[14px] text-brand-on-deep-2">Nothing yet</p>
      )}
    </div>
  );
}

function TopicTile({ topic, isOn, onToggle }) {
  const { icon: Icon, examples } = TOPIC_INFO[topic] ?? { icon: EllipsisHorizontalIcon, examples: "" };
  return (
    <li>
      <button
        type="button"
        aria-pressed={isOn}
        onClick={() => onToggle(topic)}
        className={cn(
          "relative flex h-full w-full items-start gap-3.5 rounded-ls-card border bg-ls-card p-4 text-start transition-[border-color,box-shadow,background-color] duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ls-primary",
          isOn
            ? "border-ls-primary bg-ls-sage/60 ring-1 ring-ls-primary"
            : "border-ls-line shadow-ls-card hover:border-ls-primary/60",
        )}
      >
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-[10px] transition-colors",
            isOn ? "bg-ls-primary text-ls-on-primary" : "bg-ls-mist text-ls-primary",
          )}
        >
          <Icon aria-hidden="true" className="size-[22px]" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1 pe-6">
          <span className="block font-display text-[17px] font-semibold leading-snug text-ls-ink">{topicLabel(topic)}</span>
          {examples && <span className="mt-0.5 block text-[13.5px] leading-snug text-ls-ink-2">{examples}</span>}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "absolute end-3 top-3 flex size-6 items-center justify-center rounded-full transition-colors",
            isOn ? "bg-ls-primary text-ls-on-primary" : "border border-ls-line",
          )}
        >
          {isOn && <CheckIcon className="size-3.5" strokeWidth={3} />}
        </span>
      </button>
    </li>
  );
}

/**
 * Setup after sign-up: what you want to learn, then what you could teach.
 * These broad topics drive the people Discover recommends. A deep panel keeps
 * your place and your picks in view; the topics are big, described tiles.
 */
export default function OnboardingPage({ step }) {
  const config = steps[step];
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();
  const [selected, setSelected] = useState(() => readStored(config.storageKey));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => setSelected(readStored(config.storageKey)), [config.storageKey]);

  const toggle = (topic) =>
    setSelected((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      const res = await api.patch(`/${config.endpoint}/${user.id}`, { preferences: selected });
      localStorage.setItem(config.storageKey, JSON.stringify(res.data[config.responseKey] ?? selected));
      navigate(config.next, { replace: true });
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't save your topics. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  const learning = step === "learn" ? selected : readStored(steps.learn.storageKey);
  const teaching = step === "teach" ? selected : readStored(steps.teach.storageKey);
  const name = firstName(user?.name);
  const count = selected.length;

  return (
    <div className="min-h-dvh bg-ls-bg lg:grid lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
      {/* Phones: a compact bar with the step count and a two-part progress line. */}
      <header className="bg-brand-deep px-5 pb-4 pt-4 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold text-brand-on-deep-2">Step {config.number} of 2</span>
            <ThemeToggle tone="deep" />
          </div>
        </div>
        <div aria-hidden="true" className="mt-4 grid grid-cols-2 gap-1.5">
          {[1, 2].map((n) => (
            <span key={n} className={cn("h-1.5 rounded-full", n <= config.number ? "bg-brand-mint" : "bg-brand-deep-raised")} />
          ))}
        </div>
      </header>

      {/* Wide screens: where you are, why it matters, and what you've picked. */}
      <aside className="hidden bg-brand-deep text-brand-on-deep lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-10 overflow-y-auto px-8 py-10 xl:px-10">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <ThemeToggle tone="deep" />
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-brand-on-deep">
              {step === "learn"
                ? `${name ? `Welcome, ${name}.` : "Welcome."} Two quick questions.`
                : `Nearly done${name ? `, ${name}` : ""}. One more question.`}
            </p>
            <p className="text-[15.5px] leading-relaxed text-brand-on-deep-2">
              Swaps go both ways: you learn from someone and teach them something back. Your answers decide who we
              put in front of you. You can change them any time.
            </p>
          </div>
          <Progress current={config.number} />
          <div className="mt-auto flex flex-col gap-5 border-t border-brand-line-on-deep pt-6">
            <Picks label="You want to learn" topics={learning} />
            <Picks label="You could teach" topics={teaching} />
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col">
        <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-5 pb-8 pt-8 sm:px-8 lg:px-12 lg:pt-14">
          <p className="hidden text-[14px] font-semibold uppercase tracking-[0.08em] text-ls-primary lg:block">
            Step {config.number} of 2
          </p>
          {step === "learn" && name && (
            <p className="text-[16px] font-semibold text-ls-primary lg:hidden">Welcome, {name}!</p>
          )}
          <h1
            id="onboarding-heading"
            className="mt-2 font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.025em] text-ls-ink sm:text-[40px]"
          >
            {config.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ls-ink-2">{config.subtitle}</p>

          <ul aria-labelledby="onboarding-heading" className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {TOPICS.map((topic) => (
              <TopicTile key={topic} topic={topic} isOn={selected.includes(topic)} onToggle={toggle} />
            ))}
          </ul>
        </div>

        <div className="sticky bottom-0 border-t border-ls-line bg-ls-card/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-3 px-5 py-3.5 sm:px-8 lg:px-12">
            <div className="flex min-w-0 items-center gap-3">
              {step === "teach" && (
                <BrandButton to="/learn" variant="ghost" icon={ArrowLeftIcon} className="-ms-3">
                  Back
                </BrandButton>
              )}
              <p aria-live="polite" className="truncate text-[14.5px] text-ls-ink-2">
                {count ? (
                  <>
                    <span className="font-semibold text-ls-ink">{count}</span> picked
                  </>
                ) : (
                  "Pick at least one"
                )}
              </p>
            </div>
            <BrandButton
              size="lg"
              iconEnd={ArrowRightIcon}
              disabled={count === 0 || isSaving}
              isLoading={isSaving}
              onClick={handleContinue}
            >
              {step === "teach" ? "Finish setup" : "Continue"}
            </BrandButton>
          </div>
        </div>
      </main>
    </div>
  );
}
