import { Link } from "react-router-dom";
import { ArrowRightIcon, ChatBubbleLeftRightIcon, MapPinIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { skillLabel } from "../common/SkillMeta";
import { cn } from "../../lib/cn";
import { displayName, sharedSkills } from "../../lib/format";
import { chatPath } from "../../lib/navigation";

const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

/** Up to `limit` skills as small pills, then "+N". Skills you share are drawn solid. */
function Skills({ label, items, shared, limit = 3 }) {
  if (items.length === 0) return null;
  const sharedSet = new Set(shared.map((s) => s.toLowerCase()));
  const visible = items.slice(0, limit);
  const hidden = items.length - visible.length;
  return (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">{label}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {visible.map((skill) => (
          <li
            key={skill}
            className={cn(
              "rounded-full px-2.5 py-1 text-[13px] font-medium leading-none",
              sharedSet.has(skill.toLowerCase())
                ? "bg-ls-primary text-ls-on-primary"
                : "border border-ls-line text-ls-ink",
            )}
          >
            {skill}
          </li>
        ))}
        {hidden > 0 && <li className="px-1 py-1 text-[13px] leading-none text-ls-ink-2">+{hidden} more</li>}
      </ul>
    </div>
  );
}

/**
 * A person in Discover, drawn like the landing page's session cards: who and
 * where on top, why you matched, what they teach and want to learn, then a
 * perforated strip with the profile and a message link. The name link covers
 * the card. Pass the viewer's skill names (`myLearn`, `myTeach`) to explain the match.
 */
export default function PersonCard({ person, myLearn = [], myTeach = [] }) {
  const id = person.userId || person._id;
  const name = displayName(person.name);
  const teaches = (person.canTeach || []).map(skillLabel).filter(Boolean);
  const learns = (person.toLearn || []).map(skillLabel).filter(Boolean);
  const place = [person.city, person.state].filter(Boolean).join(", ");
  const canTeachMe = sharedSkills(teaches, myLearn);
  const wantsMine = sharedSkills(learns, myTeach);
  const reason = canTeachMe.length
    ? `Teaches ${canTeachMe[0]}, which you want to learn`
    : wantsMine.length
      ? `Wants to learn ${wantsMine[0]}, which you teach`
      : null;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card",
        "transition-[translate,border-color,box-shadow] duration-300 ease-ls",
        "hover:-translate-y-0.5 hover:border-ls-primary/40 hover:shadow-ls-float motion-reduce:hover:translate-y-0",
        "has-[a:focus-visible]:border-ls-primary",
      )}
    >
      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ls-sage font-display text-[16px] font-semibold text-ls-primary"
          >
            {initials(name)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-[19px] font-semibold leading-tight tracking-[-0.015em] text-ls-ink">
              <Link to={`/users/${id}`} className="outline-none after:absolute after:inset-0 after:rounded-ls-card">
                {name}
              </Link>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-[13.5px] text-ls-ink-2">
              <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{place || "Meets online"}</span>
            </p>
          </div>
        </div>

        {reason && (
          <p className="-mx-1 flex items-start gap-2 rounded-[8px] bg-ls-sage px-3 py-2 text-[13.5px] font-medium leading-snug text-ls-primary">
            <SparklesIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
            {reason}
          </p>
        )}

        <div className="flex flex-col gap-4">
          <Skills label="Teaches" items={teaches} shared={canTeachMe} />
          <Skills label="Wants to learn" items={learns} shared={wantsMine} />
          {teaches.length === 0 && learns.length === 0 && (
            <p className="text-[14px] leading-relaxed text-ls-ink-2">
              Hasn&apos;t listed skills yet. Say hello to find out what they know.
            </p>
          )}
        </div>
      </div>

      <div className="flex border-t-2 border-dashed border-ls-line text-[14px] font-semibold">
        <span
          aria-hidden="true"
          className="flex flex-1 items-center gap-1 rounded-bl-[9px] px-5 py-3 text-ls-primary transition-colors duration-300 group-hover:bg-ls-sage"
        >
          View profile
          <ArrowRightIcon className="size-4 transition-transform duration-300 ease-ls group-hover:translate-x-0.5" strokeWidth={2} />
        </span>
        {person.email && (
          // Sits above the card-wide profile link.
          <Link
            to={chatPath(person.email, name)}
            className="relative z-10 flex items-center gap-1.5 rounded-br-[9px] border-s-2 border-dashed border-ls-line px-5 text-ls-ink-2 transition-colors hover:bg-ls-mist hover:text-ls-ink"
          >
            <ChatBubbleLeftRightIcon aria-hidden="true" className="size-[18px]" />
            Message<span className="sr-only"> {name}</span>
          </Link>
        )}
      </div>
    </article>
  );
}
