// Values are what the backend stores; labels are what people read.
// The backend accepts only these three levels (no "expert").
export const PROFICIENCY_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const MODE_OPTIONS = [
  { value: "online", label: "Online" },
  { value: "offline", label: "In person" },
  { value: "both", label: "Online or in person" },
];

/** Saved values may be capitalised ("Beginner"); options use lowercase. */
export const normalizeOption = (value, options) =>
  options.find((o) => o.value === String(value ?? "").toLowerCase())?.value ?? null;

// Offered while typing languages; anything else can still be entered.
export const LANGUAGE_SUGGESTIONS = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Bengali",
  "Tamil",
  "Telugu",
  "Marathi",
  "Gujarati",
  "Kannada",
  "Punjabi",
  "Urdu",
  "Mandarin",
  "Japanese",
  "Arabic",
  "Portuguese",
];
