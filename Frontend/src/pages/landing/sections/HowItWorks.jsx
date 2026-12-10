import { useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.span>; the lint config has no JSX member tracking
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import {
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  CheckIcon,
  PlusIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";
import { cn } from "../../../lib/cn";
import { howItWorks } from "../content";
import { ButtonLink, Container, Reveal } from "../ui";

const { demo } = howItWorks;

/* ---------- Small product pictures, one per step (decorative; the step text carries the meaning) ---------- */

function Chip({ children, tone = "plain" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium",
        tone === "teach" && "bg-ls-sage text-ls-primary",
        tone === "plain" && "border border-ls-line bg-ls-bg text-ls-ink",
        tone === "add" && "border border-dashed border-ls-line text-ls-ink-2",
      )}
    >
      {children}
    </span>
  );
}

function SkillsDemo() {
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        {[
          { label: "I can teach", items: demo.teach, tone: "teach" },
          { label: "I want to learn", items: demo.learn, tone: "plain" },
        ].map((group) => (
          <div key={group.label}>
            <p className="text-[13px] font-medium text-ls-ink-2">{group.label}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <Chip key={item} tone={group.tone}>
                  {item}
                </Chip>
              ))}
              <Chip tone="add">
                <PlusIcon className="size-3.5" strokeWidth={2} />
                Add
              </Chip>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-ls-line pt-4 text-sm text-ls-ink-2">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <CalendarDaysIcon className="size-4 shrink-0 text-ls-primary" />
          Free to teach:
        </span>
        <span className="font-medium text-ls-ink">{demo.hours}</span>
      </p>
    </div>
  );
}

function MatchDemo() {
  return (
    <ul className="divide-y divide-ls-line">
      {demo.matches.map((match) => (
        <li key={match.name} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ls-sage text-[12px] font-semibold text-ls-primary">
            {match.initials}
          </span>
          {/* min width makes the badge wrap under the text on narrow cards, not squeeze it */}
          <div className="min-w-[12rem] flex-1">
            <p className="text-[15px] font-medium leading-tight text-ls-ink">{match.name}</p>
            <p className="mt-0.5 text-[13px] text-ls-ink-2">{match.detail}</p>
          </div>
          {match.twoWay ? (
            <span className="ms-12 inline-flex items-center gap-1.5 rounded-full bg-ls-sage px-2.5 py-1 text-[13px] font-medium text-ls-primary sm:ms-0">
              <ArrowsRightLeftIcon className="size-3.5" strokeWidth={2} />
              Two-way match
            </span>
          ) : (
            <span className="ms-12 inline-flex items-center gap-1.5 rounded-full border border-ls-line px-2.5 py-1 text-[13px] font-medium text-ls-ink-2 sm:ms-0">
              <ArrowRightIcon className="size-3.5" strokeWidth={2} />
              Teaches what you want
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function BookDemo() {
  return (
    <div>
      <p className="text-[13px] font-medium text-ls-ink-2">{demo.bookWith}&apos;s open times this week</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {demo.slots.map((slot, i) => (
          <span
            key={slot}
            className={cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-[10px] px-3 py-2 text-sm font-medium",
              i === demo.chosen
                ? "bg-ls-highlight font-semibold text-ls-on-highlight"
                : "border border-ls-line bg-ls-bg text-ls-ink",
            )}
          >
            {i === demo.chosen && <CheckIcon className="size-3.5" strokeWidth={2.5} />}
            {slot}
          </span>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3 rounded-ls-control bg-ls-mist p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ls-primary text-ls-on-primary">
          <VideoCameraIcon className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-tight text-ls-ink">Request accepted</p>
          <p className="mt-0.5 text-[13px] text-ls-ink-2">Google Meet link added to both calendars</p>
        </div>
      </div>
    </div>
  );
}

const demos = { list: SkillsDemo, match: MatchDemo, book: BookDemo };

/* ---------- Steps ---------- */

/**
 * One step on the timeline. Its marker fills once the step's top passes 60% of the
 * viewport, and the line below it fills as the step scrolls by, reaching the next
 * marker just as that one fills.
 */
function Step({ step, isLast }) {
  const ref = useRef(null);
  const [reached, setReached] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => setReached(value > 0));
  const Demo = demos[step.id];

  return (
    // The gap between steps is padding on the text column, not on the <li>, so the
    // marker column (and its line) runs the full height down to the next marker.
    <li ref={ref} className="group relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-5 sm:gap-x-7">
      <div className="relative flex justify-center" aria-hidden="true">
        <span
          className={cn(
            "relative z-10 mt-2 size-5 rounded-full border-2 ring-4 ring-ls-mist transition-colors duration-300",
            reached ? "border-ls-primary bg-ls-primary" : "border-ls-line bg-ls-bg",
          )}
        />
        {!isLast && (
          <span className="absolute -bottom-2 left-1/2 top-8 w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-ls-line">
            <motion.span style={{ scaleY: scrollYProgress }} className="block h-full origin-top bg-ls-primary" />
          </span>
        )}
      </div>

      <Reveal className="pb-16 group-last:pb-0 lg:pb-24">
        <h3 className="text-[clamp(1.375rem,1vw+1rem,1.625rem)] font-semibold leading-tight tracking-[-0.02em]">
          {step.title}
        </h3>
        <p className="mt-3 max-w-[36rem] text-[17px] leading-relaxed text-ls-ink-2">{step.body}</p>
        <div aria-hidden="true" className="mt-6 rounded-ls-card border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6">
          <Demo />
        </div>
      </Reveal>
    </li>
  );
}

export default function HowItWorks() {
  const { steps } = howItWorks;

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="bg-ls-mist">
      <Container className="grid gap-12 py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20 lg:py-32">
        {/* Stays in view on desktop while the steps scroll past. */}
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <h2
            id="how-title"
            className="text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {howItWorks.title}
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-ls-ink-2">{howItWorks.intro}</p>
          <ButtonLink to={howItWorks.cta.to} icon={ArrowRightIcon} className="mt-8">
            {howItWorks.cta.label}
          </ButtonLink>
        </Reveal>

        <ol>
          {steps.map((step, i) => (
            <Step key={step.id} step={step} isLast={i === steps.length - 1} />
          ))}
        </ol>
      </Container>
    </section>
  );
}
