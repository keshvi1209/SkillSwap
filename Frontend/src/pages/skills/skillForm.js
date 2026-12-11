import { MODE_OPTIONS, PROFICIENCY_OPTIONS } from "../../components/skills/options";

export const emptySkill = {
  skill: "",
  experience: "",
  description: "",
  proficiency: null,
  mode: null,
  languages: [],
  tags: [],
  certificates: [],
};

/** Level choices with a hint that depends on whether you're teaching or learning. */
const LEVEL_HINTS = {
  teach: { beginner: "You can teach the basics", intermediate: "Comfortable with most of it", advanced: "Years of practice" },
  learn: { beginner: "Starting from zero", intermediate: "You know the basics", advanced: "You want to go deeper" },
};
export const levelChoices = (kind) =>
  PROFICIENCY_OPTIONS.map((o) => ({ ...o, hint: LEVEL_HINTS[kind][o.value] }));

const MODE_HINTS = { online: "Over a video call", offline: "Meet up locally", both: "Whichever suits" };
export const modeChoices = MODE_OPTIONS.map((o) => ({
  ...o,
  label: o.value === "both" ? "Either" : o.label,
  hint: MODE_HINTS[o.value],
}));

export const LEVEL_LABEL = Object.fromEntries(PROFICIENCY_OPTIONS.map((o) => [o.value, o.label]));
export const MODE_LABEL = { online: "Online", offline: "In person", both: "Online or in person" };

export const MAX_DESCRIPTION = 600;

/** Field errors, keyed by field; empty when the form can be saved. */
export function validateSkill(form, kind) {
  const errors = {};
  if (!form.skill.trim()) errors.skill = kind === "teach" ? "Name the skill" : "Say what you want to learn";
  if (!form.proficiency) errors.proficiency = "Choose a level";
  if (!form.mode) errors.mode = "Choose how you'd like to meet";
  if (form.languages.length === 0) errors.languages = "Add at least one language";
  if (kind === "teach") {
    const years = Number(form.experience);
    if (form.experience === "" || form.experience === null || !Number.isFinite(years) || years < 0 || years > 60) {
      errors.experience = "Enter 0 to 60";
    }
    if (!form.description.trim()) errors.description = "Say what a session covers";
  }
  return errors;
}

/** Drops blanks (older skills can have empty tags) and keeps one of each, whatever the casing. */
export function cleanList(list = []) {
  const seen = new Set();
  return list
    .map((item) => String(item ?? "").trim())
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
