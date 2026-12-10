import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, MapPinIcon, VideoCameraIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/20/solid";
import { AnimatedGroup } from "../../../components/motion-primitives/animated-group";
import { cn } from "../../../lib/cn";
import { categories, explore, sessions } from "../content";
import TabList from "../TabList";
import { ButtonLink, Container, Reveal } from "../ui";

const EASE = [0.22, 1, 0.36, 1];

const gridVariants = {
  container: { visible: { transition: { staggerChildren: 0.06 } } },
  item: {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  },
};

function sessionsFor(categoryId) {
  if (categoryId === "all") return sessions.filter((s) => s.featured);
  const { topics } = categories.find((c) => c.id === categoryId);
  return sessions.filter((s) => topics.includes(s.topic));
}

/**
 * An example session, drawn like the hero's noticeboard cards: details on top,
 * a perforated strip of open slots and a Book tab along the bottom.
 * The title link covers the whole card.
 */
function SessionCard({ session }) {
  const online = session.format === "online";
  const FormatIcon = online ? VideoCameraIcon : MapPinIcon;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card",
        "transition-[translate,border-color,box-shadow] duration-300 ease-ls",
        "hover:-translate-y-1 hover:border-ls-primary/40 hover:shadow-ls-float motion-reduce:hover:translate-y-0",
        "has-[a:focus-visible]:border-ls-primary has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ls-primary/30",
      )}
    >
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-ls-sage px-2.5 py-1 text-[13px] font-medium text-ls-primary">{session.topic}</span>
          <span className="inline-flex items-center gap-1.5 text-[13px] text-ls-ink-2">
            <FormatIcon aria-hidden="true" className="size-4" />
            {online ? "Online" : "In person"}
          </span>
        </div>

        <h3 className="mt-5 text-[22px] font-semibold leading-tight tracking-[-0.015em]">
          <Link to={explore.cta.to} className="outline-none after:absolute after:inset-0 after:rounded-ls-card">
            {session.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm text-ls-ink-2">
          {session.level} · {session.minutes} min
        </p>

        <div className="mt-auto flex items-center gap-3 pt-6">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ls-sage text-[12px] font-semibold text-ls-primary"
          >
            {session.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium leading-tight text-ls-ink">{session.teacher}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ls-ink-2">
              <StarIcon aria-hidden="true" className="size-3.5" />
              {session.rating} · {session.reviews} reviews
            </p>
          </div>
        </div>
      </div>

      <div className="flex border-t-2 border-dashed border-ls-line text-[13px]">
        <span className="sr-only">Open times:</span>
        {session.slots.map((slot) => (
          <span
            key={slot}
            className="flex-1 whitespace-nowrap border-e border-dashed border-ls-line px-1 py-3 text-center font-medium text-ls-ink-2"
          >
            {slot}
          </span>
        ))}
        <span
          aria-hidden="true"
          className="flex flex-1 items-center justify-center gap-1 rounded-br-[9px] font-semibold text-ls-primary transition-colors duration-300 group-hover:bg-ls-sage"
        >
          Book
          <ArrowRightIcon className="size-3.5 transition-transform duration-300 ease-ls group-hover:translate-x-0.5" strokeWidth={2} />
        </span>
      </div>
    </article>
  );
}

export default function Explore() {
  const [active, setActive] = useState("all");
  const list = sessionsFor(active);

  return (
    <section id="explore" aria-labelledby="explore-title">
      <Container className="py-24 lg:py-32">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2
            id="explore-title"
            className="max-w-[16ch] text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {explore.title}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-ls-ink-2">{explore.intro}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <TabList
            items={categories}
            active={active}
            onChange={setActive}
            label="Categories"
            idPrefix="explore"
            panelId="explore-panel"
          />
        </Reveal>

        {/* On desktop every category fits in two rows of ~264px cards; reserving them
            stops the rest of the page jumping when you switch tabs. */}
        <div
          role="tabpanel"
          id="explore-panel"
          aria-labelledby={`explore-tab-${active}`}
          className="mt-8 lg:min-h-[calc(2*16.5rem+1.25rem)]"
        >
          {/* Keyed by category, so the cards re-stagger in on every switch.
              Phones show three cards; the note and button below lead on from there. */}
          <AnimatedGroup
            key={active}
            whenInView
            as="ul"
            asChild="li"
            variants={gridVariants}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-sm:[&>li:nth-child(n+4)]:hidden"
            itemClassName="h-full"
          >
            {list.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </AnimatedGroup>
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 border-t border-ls-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-ls-ink-2">{explore.note}</p>
          <ButtonLink to={explore.cta.to} variant="secondary" icon={ArrowRightIcon}>
            {explore.cta.label}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
