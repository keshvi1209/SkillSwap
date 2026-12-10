import { useEffect, useState } from "react";
import { ArrowRightIcon, CheckIcon, ClockIcon } from "@heroicons/react/24/outline";
import { TransitionPanel } from "../../../components/motion-primitives/transition-panel";
import { cn } from "../../../lib/cn";
import { twoSides } from "../content";
import TabList from "../TabList";
import { ButtonLink, Container, Reveal } from "../ui";

const { demo } = twoSides;
const EASE = [0.22, 1, 0.36, 1];

const panelVariants = {
  enter: { opacity: 0, y: 12 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

/* ---------- Pictures (decorative; the points beside them carry the meaning) ---------- */

function Board({ children }) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[380px] items-center justify-center rounded-ls-panel bg-ls-sage p-5 shadow-ls-panel sm:min-h-[440px] sm:p-10"
    >
      {children}
    </div>
  );
}

function Avatar({ initials, tone = "sage" }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold",
        tone === "sage" ? "bg-ls-sage text-ls-primary" : "bg-ls-primary text-ls-on-primary",
      )}
    >
      {initials}
    </span>
  );
}

/** Learner side: a chat with the teacher, ending in a pending request. */
function ChatPicture() {
  return (
    <Board>
      <div className="w-full max-w-sm rounded-ls-card border border-ls-line bg-ls-card shadow-ls-float">
        <div className="flex items-center gap-3 border-b border-ls-line px-5 py-4">
          <Avatar initials={demo.chatWith.initials} />
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-tight text-ls-ink">{demo.chatWith.name}</p>
            <p className="mt-0.5 text-[13px] text-ls-ink-2">{demo.chatWith.skill}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 px-5 py-5">
          {demo.messages.map((message) => (
            <p
              key={message.text}
              className={cn(
                "max-w-[85%] rounded-[18px] px-3.5 py-2.5 text-sm leading-snug",
                message.from === "you"
                  ? "self-end rounded-br-[6px] bg-ls-primary text-ls-on-primary"
                  : "self-start rounded-bl-[6px] bg-ls-mist text-ls-ink",
              )}
            >
              {message.text}
            </p>
          ))}
        </div>
        <p className="flex items-center gap-2 border-t border-ls-line px-5 py-3.5 text-[13px] font-medium text-ls-ink-2">
          <ClockIcon className="size-4 text-ls-primary" />
          {demo.requestSent}
        </p>
      </div>
    </Board>
  );
}

/** Teacher side: weekly hours, and a request waiting for a decision. */
function RequestPicture() {
  return (
    <Board>
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="rounded-ls-card border border-ls-line bg-ls-card p-5 shadow-ls-float">
          <p className="text-[13px] font-medium text-ls-ink-2">Your teaching hours</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {demo.week.map((day) => (
              <div key={day.day} className="flex flex-col items-center gap-1.5">
                <span className="text-[12px] text-ls-ink-2">{day.day}</span>
                <span
                  className={cn(
                    "h-12 w-full rounded-[8px]",
                    day.free ? "bg-ls-primary/80" : "border border-dashed border-ls-line",
                  )}
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ls-ink-2">
            {demo.week
              .filter((d) => d.free)
              .map((d) => `${d.day} ${d.hours}`)
              .join(" · ")}
          </p>
        </div>

        <div className="rounded-ls-card border border-ls-line bg-ls-card p-5 shadow-ls-float sm:ms-8">
          <div className="flex items-center gap-3">
            <Avatar initials={demo.request.initials} />
            <p className="min-w-0 text-[15px] leading-snug text-ls-ink">
              <span className="font-semibold">{demo.request.name}</span> wants to learn{" "}
              <span className="font-semibold">{demo.request.skill}</span>
            </p>
          </div>
          <p className="mt-2 ps-12 text-[13px] text-ls-ink-2">{demo.request.when}</p>
          <div className="mt-4 flex gap-2 ps-12">
            <span className="inline-flex h-9 items-center rounded-[10px] bg-ls-primary px-4 text-sm font-semibold text-ls-on-primary">
              Accept
            </span>
            <span className="inline-flex h-9 items-center rounded-[10px] border border-ls-line px-4 text-sm font-semibold text-ls-ink">
              Decline
            </span>
          </div>
        </div>
      </div>
    </Board>
  );
}

const pictures = { learn: ChatPicture, teach: RequestPicture };

function RolePanel({ role }) {
  const Picture = pictures[role.id];
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <h3 className="text-[clamp(1.5rem,1.4vw+1rem,2rem)] font-semibold leading-tight tracking-[-0.02em]">
          {role.heading}
        </h3>
        <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {role.points.map((point) => (
            <li key={point.title} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ls-sage text-ls-primary">
                <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
              </span>
              <div>
                <p className="font-semibold leading-snug text-ls-ink">{point.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ls-ink-2">{point.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <ButtonLink to={role.cta.to} icon={ArrowRightIcon} className="mt-10">
          {role.cta.label}
        </ButtonLink>
      </div>
      <Picture />
    </div>
  );
}

export default function TwoSides() {
  const { roles } = twoSides;
  const [active, setActive] = useState("learn");

  // The navbar's "For teachers" link (#teach) opens this section on the teaching side.
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#teach") setActive("teach");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const activeIndex = roles.findIndex((r) => r.id === active);

  return (
    <section id="teach" aria-labelledby="sides-title">
      <Container className="py-24 lg:py-32">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2
            id="sides-title"
            className="max-w-[16ch] text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {twoSides.title}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-ls-ink-2">{twoSides.intro}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <TabList
            items={roles}
            active={active}
            onChange={setActive}
            label="Choose a side"
            idPrefix="sides"
            panelId="sides-panel"
          />
        </Reveal>

        <TransitionPanel
          activeIndex={activeIndex}
          variants={panelVariants}
          transition={{ duration: 0.35, ease: EASE }}
          className="mt-12"
          panelProps={{ id: "sides-panel", role: "tabpanel", "aria-labelledby": `sides-tab-${active}` }}
        >
          {roles.map((role) => (
            <RolePanel key={role.id} role={role} />
          ))}
        </TransitionPanel>
      </Container>
    </section>
  );
}
