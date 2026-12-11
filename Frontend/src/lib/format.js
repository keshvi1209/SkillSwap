/**
 * Names come in as typed ("KESHVI AGARWAL", "keshvi agarwal"). Show all-caps or
 * all-lowercase names in title case; leave deliberate mixed casing ("McKenzie") alone.
 */
export function displayName(name) {
  const text = String(name ?? "").trim().replace(/\s+/g, " ");
  if (!text) return "Member";
  if (text !== text.toUpperCase() && text !== text.toLowerCase()) return text;
  return text
    .toLowerCase()
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Case-insensitive overlap between two lists of skill names, in the order of `a`. */
export function sharedSkills(a = [], b = []) {
  const wanted = new Set(b.map((s) => String(s).trim().toLowerCase()));
  return a.filter((s) => wanted.has(String(s).trim().toLowerCase()));
}
