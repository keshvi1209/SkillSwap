import { Link } from "react-router-dom";
import { CalendarDaysIcon, MagnifyingGlassIcon, PencilSquareIcon, PlusIcon } from "@heroicons/react/24/outline";
import BrandButton from "../../components/brand/BrandButton";
import { ArrowLink } from "../../components/brand/AppPage";
import { cn } from "../../lib/cn";
import { LEVEL_LABEL, MODE_LABEL, cleanList } from "./skillForm";

const LEVELS = ["beginner", "intermediate", "advanced"];

/** The skill's first letter on a square: solid for teaching, outlined for learning, as on the calendar. */
export function SkillInitial({ name, teaching, size = "md" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[10px] font-display font-semibold",
        size === "lg" ? "size-14 text-[26px]" : "size-11 text-[20px]",
        teaching ? "bg-ls-primary text-ls-on-primary" : "border-2 border-ls-primary text-ls-primary",
      )}
    >
      {String(name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** Three steps, filled up to the level, then its name. */
export function LevelMeter({ level }) {
  const value = String(level || "").toLowerCase();
  const index = LEVELS.indexOf(value);
  if (index < 0) return null;
  return (
    <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-ls-ink-2">
      <span aria-hidden="true" className="flex gap-0.5">
        {LEVELS.map((step, i) => (
          <span key={step} className={cn("h-2.5 w-4 rounded-[3px]", i <= index ? "bg-ls-primary" : "bg-ls-ink-2/25")} />
        ))}
      </span>
      {LEVEL_LABEL[value]}
    </span>
  );
}

function Tags({ tags, className }) {
  const list = cleanList(tags);
  if (list.length === 0) return null;
  return (
    <ul aria-label="Tags" className={cn("flex flex-wrap gap-1.5", className)}>
      {list.slice(0, 6).map((tag) => (
        <li key={tag} className="rounded-full bg-ls-mist px-2.5 py-0.5 text-[13px] font-medium text-ls-ink-2">
          #{tag}
        </li>
      ))}
      {list.length > 6 && <li className="px-1 py-0.5 text-[13px] text-ls-ink-2">+{list.length - 6}</li>}
    </ul>
  );
}

/** "4 years · Online · English, Hindi" */
function facts(skill, { withYears }) {
  const years = Number(skill.experience) || 0;
  const languages = cleanList(skill.languages);
  return [
    withYears && years > 0 && `${years} ${years === 1 ? "year" : "years"}`,
    MODE_LABEL[String(skill.mode || "").toLowerCase()],
    languages.length > 0 && languages.join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * A skill you teach, as learners will read it: level, what a session covers,
 * the facts and tags. `editTo` adds Edit; `profileTo` a link to the public card;
 * `onBook` (on someone else's profile) a Book button instead.
 */
export function TeachCard({ skill, editTo, profileTo, onBook, as: As = "li" }) {
  const line = facts(skill, { withYears: true });
  return (
    <As className="flex flex-col rounded-ls-card border border-ls-line bg-ls-card shadow-ls-card">
      <div className="flex items-start gap-4 p-5 pb-0">
        <SkillInitial name={skill.skill} teaching size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-display text-[21px] font-semibold leading-tight tracking-[-0.015em] text-ls-ink">
            {skill.skill}
          </h3>
          <div className="mt-1.5">
            <LevelMeter level={skill.proficiency} />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4">
        {skill.description ? (
          <p className="line-clamp-3 text-[15px] leading-relaxed text-ls-ink">{skill.description}</p>
        ) : (
          <p className="text-[15px] italic text-ls-ink-2">No description yet.</p>
        )}
        {line && <p className="mt-3 text-[13.5px] text-ls-ink-2">{line}</p>}
        <Tags tags={skill.tags} className="mt-3" />
      </div>
      {(editTo || profileTo) && (
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-ls-line px-5 py-3">
          {editTo ? (
            <Link
              to={editTo}
              className="inline-flex items-center gap-1.5 rounded-[6px] text-[14.5px] font-semibold text-ls-ink hover:text-ls-primary"
            >
              <PencilSquareIcon aria-hidden="true" className="size-4" strokeWidth={2} />
              Edit<span className="sr-only"> {skill.skill}</span>
            </Link>
          ) : (
            <span />
          )}
          {profileTo && <ArrowLink to={profileTo}>On your profile</ArrowLink>}
        </div>
      )}
      {onBook && !editTo && (
        <div className="mt-5 border-t border-ls-line p-4">
          <BrandButton variant="secondary" icon={CalendarDaysIcon} fullWidth onClick={() => onBook(skill)}>
            Book this<span className="sr-only"> ({skill.skill})</span>
          </BrandButton>
        </div>
      )}
      {!editTo && !profileTo && !onBook && <div className="h-5" />}
    </As>
  );
}

/**
 * Something someone wants to learn: where they are and how they'd like to meet.
 * On your own list it has Find teachers; elsewhere pass `findTeachers={false}`
 * and, say, a `note` that you could teach it.
 */
export function LearnCard({ skill, findTeachers = true, note }) {
  const line = facts(skill, { withYears: false });
  return (
    <li className="flex flex-wrap items-start gap-4 rounded-ls-card border border-ls-line bg-ls-card p-4 shadow-ls-card sm:flex-nowrap">
      <SkillInitial name={skill.skill} />
      <div className="min-w-0 flex-1 basis-48">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 className="break-words text-[17px] font-semibold leading-snug text-ls-ink">{skill.skill}</h3>
          {note}
        </div>
        <div className="mt-1">
          <LevelMeter level={skill.proficiency} />
        </div>
        {line && <p className="mt-2 text-[13.5px] text-ls-ink-2">{line}</p>}
        <Tags tags={skill.tags} className="mt-2.5" />
      </div>
      {findTeachers && (
        <BrandButton
          to={`/?q=${encodeURIComponent(skill.skill)}`}
          size="sm"
          variant="secondary"
          icon={MagnifyingGlassIcon}
          className="ms-[60px] sm:ms-0"
        >
          Find teachers<span className="sr-only"> for {skill.skill}</span>
        </BrandButton>
      )}
    </li>
  );
}

/** Dashed tile that opens the add form. */
export function AddTile({ label, onClick, className }) {
  return (
    <li className={cn("flex", className)}>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-center gap-2.5 rounded-ls-card border-2 border-dashed border-ls-line px-4 py-6 text-[15px] font-semibold text-ls-ink-2 transition-colors hover:border-ls-primary hover:text-ls-primary"
      >
        <PlusIcon aria-hidden="true" className="size-5" strokeWidth={2} />
        {label}
      </button>
    </li>
  );
}
