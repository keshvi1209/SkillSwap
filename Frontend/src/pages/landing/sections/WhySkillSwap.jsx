import { useRef } from "react";
import { useInView } from "motion/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  ArrowUpTrayIcon,
  DocumentTextIcon,
  MapPinIcon,
  PhotoIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/20/solid";
import { AnimatedNumber } from "../../../components/motion-primitives/animated-number";
import { cn } from "../../../lib/cn";
import { why } from "../content";
import { Container, Reveal } from "../ui";

/* ---------- Tile shell ---------- */

/**
 * A feature tile: a small piece of product UI on top (decorative), the claim below.
 * `deep` tiles use the evergreen panel colours, which are the same in both themes.
 */
function Tile({ tile, picture, deep = false, delay = 0, className }) {
  return (
    <Reveal delay={delay} className={cn("flex", className)}>
      <article
        className={cn(
          "flex w-full flex-col gap-7 rounded-ls-card p-6 shadow-ls-card sm:p-7",
          deep ? "bg-ls-deep" : "border border-ls-line bg-ls-card",
        )}
      >
        <div aria-hidden="true" className="flex min-h-[148px] flex-1 items-center">
          {picture}
        </div>
        <div>
          <h3 className={cn("text-xl font-semibold leading-snug tracking-[-0.015em]", deep && "text-ls-on-deep")}>
            {tile.title}
          </h3>
          <p className={cn("mt-2 max-w-[42ch] text-[15px] leading-relaxed", deep ? "text-ls-on-deep-2" : "text-ls-ink-2")}>
            {tile.body}
          </p>
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- Pictures ---------- */

function Node({ initials, label, primary }) {
  return (
    <div className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2 sm:w-auto">
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-full text-sm font-semibold",
          primary ? "bg-ls-primary text-ls-on-primary" : "bg-ls-sage text-ls-primary",
        )}
      >
        {initials}
      </span>
      <span className="text-center text-[13px] leading-snug text-ls-ink-2 sm:whitespace-nowrap">{label}</span>
    </div>
  );
}

/** One direction of the swap: a line with the skill on it and an arrowhead. */
function Flow({ skill, direction }) {
  const Arrow = direction === "right" ? ArrowRightIcon : ArrowLeftIcon;
  const line = <span className="h-0.5 min-w-3 flex-1 rounded-full bg-ls-primary/30" />;
  return (
    <div className="flex items-center">
      {direction === "left" && <Arrow className="-me-1.5 size-4 shrink-0 text-ls-primary" strokeWidth={2.25} />}
      {line}
      <span className="mx-2 whitespace-nowrap rounded-full bg-ls-sage px-3 py-1 text-[13px] font-medium text-ls-primary">
        {skill}
      </span>
      {line}
      {direction === "right" && <Arrow className="-ms-1.5 size-4 shrink-0 text-ls-primary" strokeWidth={2.25} />}
    </div>
  );
}

function MatchPicture() {
  return (
    <div className="flex w-full items-center gap-3 pb-6 sm:gap-6">
      <Node initials="You" label="Teaches guitar" primary />
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Flow skill="Guitar" direction="right" />
        <Flow skill="Python" direction="left" />
      </div>
      <Node initials="AM" label="Teaches Python" />
    </div>
  );
}

function FreePicture() {
  return (
    <span className="font-display text-[clamp(4.5rem,6vw+1rem,6rem)] font-bold leading-none tracking-[-0.045em] text-ls-on-deep">
      ₹0
    </span>
  );
}

const WEEK = [
  { day: "Thu", open: true },
  { day: "Fri", open: false },
  { day: "Sat", open: true },
  { day: "Sun", open: true },
  { day: "Mon", open: false },
  { day: "Tue", open: true },
  { day: "Wed", open: false },
];

/** The seven-day booking window; the 7 counts up the first time the tile is seen. */
function WeekPicture() {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  return (
    <div ref={ref} className="w-full">
      <p className="flex items-baseline gap-2">
        <AnimatedNumber
          value={seen ? 7 : 0}
          springOptions={{ stiffness: 55, damping: 18 }}
          className="font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-ls-ink"
        />
        <span className="text-lg font-medium text-ls-ink-2">days</span>
      </p>
      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {WEEK.map(({ day, open }) => (
          <span key={day} className="flex flex-col items-center gap-1.5">
            <span className="text-[12px] text-ls-ink-2">{day}</span>
            <span className={cn("h-1.5 w-full rounded-full", open ? "bg-ls-primary" : "bg-ls-line")} />
          </span>
        ))}
      </div>
    </div>
  );
}

function MeetPicture() {
  return (
    <div className="w-full rounded-[8px] border border-ls-line bg-ls-bg p-4">
      <div className="flex gap-3">
        <span className="w-1 shrink-0 rounded-full bg-ls-primary" />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-tight text-ls-ink">Guitar basics with Priya</p>
          <p className="mt-1 text-[13px] text-ls-ink-2">Thu, 7:30 – 8:30 PM</p>
        </div>
      </div>
      <span className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-ls-primary px-3 py-2 text-[13px] font-semibold text-ls-on-primary">
        <VideoCameraIcon className="size-4" />
        Join with Google Meet
      </span>
    </div>
  );
}

function ReviewsPicture() {
  return (
    <div className="w-full">
      <p className="text-[15px] font-medium text-ls-ink">How was your session with Priya?</p>
      <div className="mt-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon key={n} className={cn("size-7", n <= 4 ? "text-ls-primary" : "text-ls-line")} />
        ))}
      </div>
      <p className="mt-4 rounded-[10px] border border-ls-line bg-ls-bg px-3 py-2.5 text-[13px] text-ls-ink-2">
        Add a note for other learners
      </p>
    </div>
  );
}

/** The "how do you meet?" choice from the skill form, with "Both" picked. */
function ModesPicture() {
  const options = [
    { label: "Online", note: "On Google Meet", icon: VideoCameraIcon },
    { label: "In person", note: "Agree a place in chat", icon: MapPinIcon },
    { label: "Both", note: "Whichever suits you", icon: ArrowsRightLeftIcon, selected: true },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      {options.map(({ label, note, icon: Icon, selected }) => (
        <span
          key={label}
          className={cn(
            "flex items-center gap-3 rounded-[8px] border px-3 py-2.5",
            selected ? "border-ls-primary bg-ls-sage" : "border-ls-line bg-ls-bg",
          )}
        >
          <span
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
              selected ? "border-ls-primary" : "border-ls-line",
            )}
          >
            {selected && <span className="size-1.5 rounded-full bg-ls-primary" />}
          </span>
          <Icon className="size-[18px] shrink-0 text-ls-primary" />
          <span className="text-sm font-medium text-ls-ink">{label}</span>
          <span className="ms-auto min-w-0 truncate text-[13px] text-ls-ink-2">{note}</span>
        </span>
      ))}
    </div>
  );
}

function ProofPicture() {
  const files = [
    { name: "music-grade-5-certificate.pdf", size: "240 KB", icon: DocumentTextIcon },
    { name: "student-recital.jpg", size: "1.2 MB", icon: PhotoIcon },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      {files.map(({ name, size, icon: Icon }) => (
        <span key={name} className="flex items-center gap-3 rounded-[8px] border border-ls-line bg-ls-bg px-3 py-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-ls-sage text-ls-primary">
            <Icon className="size-[18px]" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ls-ink">{name}</span>
          <span className="shrink-0 text-[13px] text-ls-ink-2">{size}</span>
        </span>
      ))}
      <span className="flex items-center justify-center gap-2 rounded-[8px] border border-dashed border-ls-line px-3 py-2.5 text-[13px] font-medium text-ls-ink-2">
        <ArrowUpTrayIcon className="size-4" />
        Add a file
      </span>
    </div>
  );
}

/* ---------- Section ---------- */

export default function WhySkillSwap() {
  const { tiles } = why;

  return (
    <section id="why" aria-labelledby="why-title" className="bg-ls-mist">
      <Container className="py-24 lg:py-32">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2
            id="why-title"
            className="max-w-[16ch] text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {why.title}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-ls-ink-2">{why.intro}</p>
        </Reveal>

        {/* 6-column bento: 4+2, then 2+2+2, then 3+3. Two columns on tablet, one on phones. */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          <Tile tile={tiles.match} picture={<MatchPicture />} className="md:col-span-2 lg:col-span-4" />
          <Tile tile={tiles.free} picture={<FreePicture />} deep delay={0.06} className="lg:col-span-2" />
          <Tile tile={tiles.week} picture={<WeekPicture />} className="lg:col-span-2" />
          <Tile tile={tiles.meet} picture={<MeetPicture />} delay={0.06} className="lg:col-span-2" />
          <Tile tile={tiles.reviews} picture={<ReviewsPicture />} delay={0.12} className="lg:col-span-2" />
          <Tile tile={tiles.modes} picture={<ModesPicture />} className="lg:col-span-3" />
          <Tile tile={tiles.proof} picture={<ProofPicture />} delay={0.06} className="lg:col-span-3" />
        </div>
      </Container>
    </section>
  );
}
