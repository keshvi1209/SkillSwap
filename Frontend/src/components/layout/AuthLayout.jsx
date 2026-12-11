import { Link } from "react-router-dom";
import { ArrowsRightLeftIcon, CheckIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/20/solid";
import LayeredSteps from "../../pages/landing/art/LayeredSteps";
import { heroCards } from "../../pages/landing/content";
import { Logo } from "../../pages/landing/sections/Navbar";
import { cn } from "../../lib/cn";
import ThemeToggle from "../theme/ThemeToggle";

const points = [
  "Swap skills with people online or nearby",
  "Book sessions in each other's open times",
  "Meet on Google Meet, with the link made for you",
];

/** A small paper card for one example member. Fixed light colours: it sits on the evergreen panel in both themes. */
function MiniCard({ card, booked, className }) {
  return (
    <div className={cn("w-[min(340px,80%)] rounded-[12px] bg-brand-paper p-4 text-brand-ink shadow-ls-float", className)}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-sage text-[13px] font-semibold text-brand-primary">
          {card.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-tight text-brand-ink">{card.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-brand-ink-2">
            <StarIcon aria-hidden="true" className="size-3.5" />
            {card.rating} · {card.sessions} sessions
          </p>
        </div>
      </div>
      <p className="mt-3 text-[12.5px] text-brand-ink-2">Teaches</p>
      <p className="font-display text-[17px] font-semibold tracking-[-0.01em] text-brand-ink">{card.teaches}</p>
      {booked && (
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ls-highlight px-2.5 py-1 text-[12.5px] font-semibold text-ls-on-highlight">
          <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
          {booked} booked
        </span>
      )}
    </div>
  );
}

/** Two example members who teach each other, with the swap mark between them. */
function SwapPreview() {
  const [a, b] = heroCards;
  return (
    <div
      role="img"
      aria-label={`Example swap: ${a.name} teaches ${b.name} ${a.teaches.toLowerCase()}, and ${b.name} teaches ${a.name} ${b.teaches.toLowerCase()}.`}
      className="relative mx-auto flex w-full max-w-[480px] flex-col gap-12"
    >
      <MiniCard card={a} booked={a.slots[a.booked]} className="-rotate-[2deg]" />
      <MiniCard card={b} className="rotate-[2deg] self-end" />
      <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-mint text-brand-deep ring-[6px] ring-brand-deep">
        <ArrowsRightLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
      </span>
    </div>
  );
}

/** The SkillSwap mark and name for the evergreen panel: a mint mark and light text. */
function LogoOnDeep() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 rounded-ls-control">
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-mint text-brand-deep">
        <ArrowsRightLeftIcon aria-hidden="true" className="size-5" strokeWidth={2} />
      </span>
      <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-brand-on-deep">SkillSwap</span>
    </Link>
  );
}

/**
 * Sign in and Sign up: on wide screens an evergreen panel on the left with what
 * SkillSwap is and an example swap, and the form on the right. The form comes
 * first in the page so keyboard and screen-reader users reach it first.
 */
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-dvh bg-ls-bg lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 lg:px-14 lg:py-8">
        {/* Phones only: on wide screens the logo and theme switch sit on the green panel. */}
        <div className="flex items-center justify-between gap-4 lg:hidden">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">{children}</main>
        <p className="text-[13px] text-ls-ink-2">© {new Date().getFullYear()} SkillSwap</p>
      </div>

      {/* Fills its whole half, edge to edge, and stays in view while a long form scrolls. */}
      <aside className="hidden bg-brand-deep lg:order-first lg:block">
        <div className="sticky top-0 isolate flex h-dvh min-h-[620px] flex-col justify-between gap-10 overflow-hidden px-12 py-12 xl:px-16 xl:py-14">
          <LayeredSteps
            className="absolute inset-x-0 bottom-0 -z-10 h-[42%] w-full text-brand-mint"
            opacities={[0.04, 0.07, 0.11]}
          />
          <div>
            <div className="flex items-center justify-between gap-4">
              <LogoOnDeep />
              <ThemeToggle tone="deep" />
            </div>
            <p className="mt-14 font-display text-[clamp(2rem,3.2vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-brand-on-deep xl:mt-16">
              Teach what you know.
              <br />
              Learn what you don&apos;t.
            </p>
            <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-brand-on-deep-2">
              A community where every member is both a teacher and a learner. Free for everyone.
            </p>
          </div>

          <SwapPreview />

          <ul className="flex flex-col gap-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-[15px] text-brand-on-deep">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-mint text-brand-deep">
                  <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
