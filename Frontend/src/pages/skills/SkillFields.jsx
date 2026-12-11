import { useId, useRef, useState } from "react";
import { DocumentIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { LANGUAGE_SUGGESTIONS } from "../../components/skills/options";
import { TOPICS } from "../../components/skills/topics";
import { cn } from "../../lib/cn";
import { MAX_DESCRIPTION, cleanList, levelChoices, modeChoices } from "./skillForm";

const TAG_SUGGESTIONS = TOPICS.filter((t) => t !== "Other");

const inputClass = (error) =>
  cn(
    "mt-2 block w-full rounded-[10px] border bg-ls-card px-3.5 text-[15px] text-ls-ink placeholder:text-ls-ink-2/70",
    "focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary",
    error ? "border-[var(--color-border-error)]" : "border-ls-line",
  );

function Label({ htmlFor, as: As = "label", optional, children }) {
  return (
    <As {...(As === "label" ? { htmlFor } : {})} className="text-[14px] font-semibold text-ls-ink">
      {children}
      {optional && <span className="ms-1.5 font-normal text-ls-ink-2">Optional</span>}
    </As>
  );
}

function Message({ id, error, hint }) {
  if (!error && !hint) return null;
  return (
    <p id={id} className={cn("mt-1.5 text-[13px]", error ? "text-[var(--color-text-error)]" : "text-ls-ink-2")}>
      {error || hint}
    </p>
  );
}

/** Radio cards: a short title and a hint each. Arrow keys move between them, as with any radio group. */
function ChoiceGroup({ label, name, options, value, onChange, error }) {
  const msgId = useId();
  return (
    <fieldset aria-describedby={error ? msgId : undefined}>
      <Label as="legend">{label}</Label>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer flex-col rounded-[10px] border px-3.5 py-2.5 transition-colors",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ls-primary",
              value === option.value
                ? "border-ls-primary bg-ls-sage/70"
                : error
                  ? "border-[var(--color-border-error)] hover:bg-ls-mist"
                  : "border-ls-line hover:bg-ls-mist",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="text-[15px] font-semibold text-ls-ink">{option.label}</span>
            <span className="text-[13px] leading-snug text-ls-ink-2">{option.hint}</span>
          </label>
        ))}
      </div>
      <Message id={msgId} error={error} />
    </fieldset>
  );
}

/**
 * A short list edited as chips: type and press Enter (or a comma) to add,
 * Backspace on an empty field removes the last one. Suggestions below are
 * one click each, and narrow down as you type.
 */
function ChipInput({ id, label, optional, hint, error, value, onChange, suggestions = [], placeholder }) {
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  const msgId = `${id}-msg`;

  const add = (item) => {
    const next = cleanList([...value, item.slice(0, 40)]);
    if (next.length !== value.length) onChange(next);
    setText("");
  };
  const remove = (item) => onChange(value.filter((v) => v !== item));

  const chosen = new Set(value.map((v) => v.toLowerCase()));
  const query = text.trim().toLowerCase();
  const offered = suggestions
    .filter((s) => !chosen.has(s.toLowerCase()) && (!query || s.toLowerCase().includes(query)))
    .slice(0, 8);

  return (
    <div>
      <Label htmlFor={id} optional={optional}>
        {label}
      </Label>
      {/* A click anywhere in the box focuses the field (mouse only; the field itself is in the tab order). */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "mt-2 flex min-h-11 cursor-text flex-wrap items-center gap-1.5 rounded-[10px] border bg-ls-card p-1.5",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-ls-primary",
          error ? "border-[var(--color-border-error)]" : "border-ls-line",
        )}
      >
        {value.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 rounded-full bg-ls-sage py-1 ps-3 pe-1 text-[14px] font-medium text-ls-primary">
            {item}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                remove(item);
              }}
              className="flex size-5 items-center justify-center rounded-full hover:bg-ls-primary/15"
            >
              <XMarkIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
              <span className="sr-only">Remove {item}</span>
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={text}
          onChange={(e) => {
            const next = e.target.value;
            if (next.endsWith(",")) add(next.slice(0, -1));
            else setText(next);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (text.trim()) add(text);
            } else if (e.key === "Backspace" && !text && value.length) {
              remove(value.at(-1));
            }
          }}
          onBlur={() => text.trim() && add(text)}
          placeholder={value.length ? "" : placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={msgId}
          className="h-8 min-w-[9rem] flex-1 bg-transparent px-2 text-[15px] text-ls-ink outline-none placeholder:text-ls-ink-2/70"
        />
      </div>
      <Message id={msgId} error={error} hint={hint} />
      {offered.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="me-1 text-[13px] text-ls-ink-2">Suggestions</span>
          {offered.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-ls-ink-2/40 px-2.5 py-0.5 text-[13px] font-medium text-ls-ink-2 transition-colors hover:border-ls-primary hover:text-ls-primary"
            >
              <PlusIcon aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilesField({ id, files, onChange }) {
  return (
    <div>
      <Label htmlFor={id} optional>
        Certificates or work samples
      </Label>
      <label
        className={cn(
          "mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-ls-ink-2/40 px-4 py-4 text-[14.5px] font-semibold text-ls-ink-2 transition-colors hover:border-ls-primary hover:text-ls-primary",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ls-primary",
        )}
      >
        <PlusIcon aria-hidden="true" className="size-4" strokeWidth={2.25} />
        Choose files
        <input
          id={id}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          onChange={(e) => {
            const picked = [...(e.target.files ?? [])];
            onChange([...files, ...picked].slice(0, 10));
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>
      <p className="mt-1.5 text-[13px] text-ls-ink-2">PDF, Word or image files, up to 10.</p>
      {files.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1.5">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-[8px] bg-ls-mist px-3 py-2 text-[14px] text-ls-ink">
              <DocumentIcon aria-hidden="true" className="size-4 shrink-0 text-ls-ink-2" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="flex size-6 items-center justify-center rounded-full text-ls-ink-2 hover:bg-ls-line hover:text-ls-ink"
              >
                <XMarkIcon aria-hidden="true" className="size-4" />
                <span className="sr-only">Remove {file.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * The fields for a skill you teach (`kind="teach"`) or want to learn
 * (`kind="learn"`). `set(field)` returns that field's change handler.
 * `withFiles` adds certificate uploads (only when adding a teaching skill).
 */
export default function SkillFields({ kind, form, errors, set, withFiles = false, autoFocus = false }) {
  const id = useId();
  const isTeach = kind === "teach";

  return (
    <div className="flex flex-col gap-6">
      <div className={cn("grid gap-4", isTeach && "sm:grid-cols-[minmax(0,1fr)_9.5rem]")}>
        <div>
          <Label htmlFor={`${id}-skill`}>{isTeach ? "Skill" : "What do you want to learn?"}</Label>
          <input
            id={`${id}-skill`}
            value={form.skill}
            onChange={(e) => set("skill")(e.target.value)}
            placeholder={isTeach ? "Guitar, Python, watercolour…" : "Public speaking, French…"}
            maxLength={60}
            autoFocus={autoFocus}
            aria-invalid={Boolean(errors.skill)}
            aria-describedby={`${id}-skill-msg`}
            className={cn(inputClass(errors.skill), "h-11")}
          />
          <Message id={`${id}-skill-msg`} error={errors.skill} />
        </div>
        {isTeach && (
          <div>
            <Label htmlFor={`${id}-years`}>Years doing it</Label>
            <input
              id={`${id}-years`}
              type="number"
              inputMode="numeric"
              min={0}
              max={60}
              step={1}
              value={form.experience}
              onChange={(e) => set("experience")(e.target.value)}
              placeholder="e.g. 3"
              aria-invalid={Boolean(errors.experience)}
              aria-describedby={`${id}-years-msg`}
              className={cn(inputClass(errors.experience), "h-11 tabular-nums")}
            />
            <Message id={`${id}-years-msg`} error={errors.experience} />
          </div>
        )}
      </div>

      <ChoiceGroup
        label={isTeach ? "Your level" : "Where you are now"}
        name={`${id}-level`}
        options={levelChoices(kind)}
        value={form.proficiency}
        onChange={set("proficiency")}
        error={errors.proficiency}
      />

      <ChoiceGroup
        label={isTeach ? "How you teach" : "How you'd like to learn"}
        name={`${id}-mode`}
        options={modeChoices}
        value={form.mode}
        onChange={set("mode")}
        error={errors.mode}
      />

      {isTeach && (
        <div>
          <Label htmlFor={`${id}-about`}>What a session covers</Label>
          <textarea
            id={`${id}-about`}
            value={form.description}
            onChange={(e) => set("description")(e.target.value)}
            rows={4}
            maxLength={MAX_DESCRIPTION}
            placeholder="Who is it for, and what will they be able to do afterwards?"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={`${id}-about-msg`}
            className={cn(inputClass(errors.description), "min-h-28 resize-none py-3 leading-relaxed [field-sizing:content]")}
          />
          <p id={`${id}-about-msg`} className="mt-1.5 flex justify-between gap-3 text-[13px]">
            <span className={errors.description ? "text-[var(--color-text-error)]" : "text-ls-ink-2"}>
              {errors.description || "Learners read this before they book."}
            </span>
            <span className="shrink-0 tabular-nums text-ls-ink-2">
              {form.description.length}/{MAX_DESCRIPTION}
            </span>
          </p>
        </div>
      )}

      <ChipInput
        id={`${id}-languages`}
        label="Languages"
        hint="Type one and press Enter."
        error={errors.languages}
        value={form.languages}
        onChange={set("languages")}
        suggestions={LANGUAGE_SUGGESTIONS}
        placeholder="English"
      />

      <ChipInput
        id={`${id}-tags`}
        label="Tags"
        optional
        hint="Words people might search for."
        value={form.tags}
        onChange={set("tags")}
        suggestions={TAG_SUGGESTIONS}
        placeholder={isTeach ? "Beginners, chords…" : "Interviews, travel…"}
      />

      {withFiles && <FilesField id={`${id}-files`} files={form.certificates} onChange={set("certificates")} />}
    </div>
  );
}
