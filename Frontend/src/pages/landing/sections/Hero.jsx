import { useEffect, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used as <motion.p> etc.; the lint config has no JSX member tracking
import { motion, useReducedMotion } from "motion/react";
import { ArrowRightIcon, ArrowsRightLeftIcon, CheckIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/20/solid";
import { AnimatedGroup } from "../../../components/motion-primitives/animated-group";
import { TextEffect } from "../../../components/motion-primitives/text-effect";
import { TextLoop } from "../../../components/motion-primitives/text-loop";
import { cn } from "../../../lib/cn";
import LayeredSteps from "../art/LayeredSteps";
import { hero, heroBoardLabel, heroCards } from "../content";
import { ButtonLink, Container } from "../ui";

const EASE = [0.22, 1, 0.36, 1];

/** Fade + short rise on load, for the hero's supporting lines. */
const enter = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: EASE },
});

const cardGroupVariants = {
  container: { visible: { transition: { staggerChildren: 0.18, delayChildren: 0.45 } } },
  item: {
    hidden: { opacity: 0, y: 28, filter: "blur(4px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
  },
};

const avatarTones = [
  "bg-ls-sage text-ls-primary",
  "bg-ls-primary text-ls-on-primary",
  "bg-ls-ink text-ls-bg",
  "bg-ls-sage text-ls-primary",
];

/** One bookable slot along the card's perforated edge. The booked one tears off. */
function Slot({ label, booked }) {
  return (
    <motion.span
      className={cn(
        "relative flex flex-1 items-center justify-center gap-1 whitespace-nowrap border-s border-dashed border-ls-line px-1 py-2.5 text-center text-[12.5px] font-medium first:border-s-0",
        "transition-colors duration-300 ease-ls",
        booked
          ? "z-10 rounded-b-[6px] border-transparent bg-ls-highlight font-semibold text-ls-on-highlight shadow-ls-float"
          : "text-ls-ink-2",
      )}
      animate={booked ? { x: 6, y: 14, rotate: 6 } : { x: 0, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 17 }}
    >
      {booked && <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />}
      {label}
    </motion.span>
  );
}

function MemberCard({ card, bookedNow, className }) {
  return (
    <div className={cn("relative rounded-ls-card border border-ls-line bg-ls-card shadow-ls-float", className)}>
      {/* Pin */}
      <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-ls-primary ring-4 ring-ls-card" />

      <div className="px-5 pb-4 pt-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ls-sage text-sm font-semibold text-ls-primary">
            {card.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight text-ls-ink">{card.name}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ls-ink-2">
              <StarIcon className="size-3.5" />
              {card.rating} · {card.sessions} sessions
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-1.5">
          <div className="flex items-baseline gap-3">
            <dt className="w-[6.25rem] shrink-0 sm:w-[6.75rem] text-[13px] text-ls-ink-2">Teaches</dt>
            <dd className="min-w-0 font-display text-base sm:text-[17px] font-semibold tracking-[-0.01em] text-ls-ink">{card.teaches}</dd>
          </div>
          <div className="flex items-baseline gap-3">
            <dt className="w-[6.25rem] shrink-0 sm:w-[6.75rem] text-[13px] text-ls-ink-2">Wants to learn</dt>
            <dd className="min-w-0 text-[15px] text-ls-ink">{card.wants}</dd>
          </div>
        </dl>
      </div>

      <div className="flex border-t-2 border-dashed border-ls-line">
        {card.slots.map((slot, i) => (
          <Slot key={slot} label={slot} booked={bookedNow && i === card.booked} />
        ))}
      </div>
    </div>
  );
}

/** The hero picture: two matching members pinned to a board, one slot getting booked. */
function NoticeBoard() {
  const reduceMotion = useReducedMotion();
  const [booked, setBooked] = useState(false);

  // Tear the slot off once the cards have landed (straight away for reduced motion).
  useEffect(() => {
    const timer = setTimeout(() => setBooked(true), reduceMotion ? 0 : 1900);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <div
      role="img"
      aria-label={heroBoardLabel}
      className="relative isolate min-h-[540px] overflow-hidden rounded-ls-panel bg-ls-sage shadow-ls-panel sm:min-h-[500px] lg:min-h-[548px]"
    >
      <LayeredSteps className="absolute inset-x-0 bottom-0 h-[54%] w-full text-ls-primary" />

      <AnimatedGroup
        variants={cardGroupVariants}
        className="absolute inset-0 flex flex-col items-start justify-between p-5 sm:p-8 lg:p-10 [&>*:last-child]:self-end"
        itemClassName="w-[88%] max-w-[340px] sm:w-[70%]"
      >
        <MemberCard card={heroCards[0]} bookedNow={booked} className="-rotate-[2.5deg]" />
        <MemberCard card={heroCards[1]} bookedNow={false} className="rotate-[2deg]" />
      </AnimatedGroup>

      <motion.span
        className="absolute left-1/2 top-1/2 z-20 -ml-7 -mt-7 flex size-14 items-center justify-center rounded-full bg-ls-primary text-ls-on-primary shadow-ls-float ring-[6px] ring-ls-sage"
        initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 1.05, type: "spring", stiffness: 260, damping: 20 }}
      >
        <ArrowsRightLeftIcon aria-hidden="true" className="size-6" strokeWidth={2} />
      </motion.span>
    </div>
  );
}

export default function Hero() {
  return (
    <section aria-labelledby="hero-title">
      <Container className="grid items-center gap-12 pb-20 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-16 lg:pb-28 lg:pt-14">
        <div className="flex flex-col items-start">
          <motion.p
            {...enter(0)}
            className="inline-flex items-center gap-2 rounded-full bg-ls-sage px-3 py-1.5 text-sm font-medium text-ls-primary"
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-ls-primary" />
            {hero.pill}
          </motion.p>

          <h1
            id="hero-title"
            className="mt-6 font-display text-[clamp(2.625rem,4vw+1rem,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ls-ink"
          >
            {hero.titleLines.map((line, i) => (
              <TextEffect
                key={line}
                as="span"
                per="word"
                preset="fade-in-blur"
                delay={0.1 + i * 0.3}
                speedReveal={1.1}
                speedSegment={0.5}
                className="block"
              >
                {line}
              </TextEffect>
            ))}
          </h1>

          <motion.p {...enter(0.55)} className="mt-6 max-w-[34rem] text-lg leading-[1.6] text-ls-ink-2 sm:text-[19px]">
            {hero.lead}
          </motion.p>

          <motion.p {...enter(0.65)} className="mt-4 text-lg font-medium text-ls-ink sm:text-[19px]">
            <span className="sr-only">For example, swap {hero.swaps.join(", or ")}.</span>
            <span aria-hidden="true">
              Swap{" "}
              <TextLoop interval={2.8} className="text-ls-primary" transition={{ duration: 0.35, ease: EASE }}>
                {hero.swaps.map((swap) => (
                  <span key={swap}>{swap}</span>
                ))}
              </TextLoop>
            </span>
          </motion.p>

          <motion.div {...enter(0.75)} className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink to={hero.primaryCta.to} size="lg" icon={ArrowRightIcon}>
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryCta.href} variant="secondary" size="lg">
              {hero.secondaryCta.label}
            </ButtonLink>
          </motion.div>

          <motion.div {...enter(0.85)} className="mt-9 flex items-center gap-3">
            <div aria-hidden="true" className="flex -space-x-2">
              {hero.trustAvatars.map((initials, i) => (
                <span
                  key={initials}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full text-[12px] font-semibold ring-2 ring-ls-bg",
                    avatarTones[i % avatarTones.length],
                  )}
                >
                  {initials}
                </span>
              ))}
            </div>
            <p className="text-[15px] leading-snug text-ls-ink-2">{hero.trust}</p>
          </motion.div>
        </div>

        <motion.figure {...enter(0.25)} transition={{ duration: 0.8, delay: 0.25, ease: EASE }} className="m-0">
          <NoticeBoard />
          <figcaption className="mt-3 text-[13px] text-ls-ink-2">Example members and times.</figcaption>
        </motion.figure>
      </Container>
    </section>
  );
}
