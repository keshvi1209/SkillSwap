import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";

const capitalize = (value = "") => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const levelColor = {
  beginner: "green",
  intermediate: "blue",
  advanced: "purple",
  expert: "orange",
};

/** Proficiency is a category, so it reads as a coloured badge. */
export function ProficiencyBadge({ level }) {
  if (!level) return null;
  return <Badge variant={levelColor[level.toLowerCase()] ?? "neutral"} label={capitalize(level)} />;
}

const modeLabel = { online: "Online", offline: "In person", both: "Online or in person" };

export function ModeBadge({ mode }) {
  if (!mode) return null;
  return <Badge variant="neutral" label={modeLabel[mode.toLowerCase()] ?? capitalize(mode)} />;
}

/** A wrapping row of small tokens; `limit` trims long lists to "+N". */
export function TokenRow({ items = [], color = "default", limit, prefix = "" }) {
  const list = items.filter(Boolean);
  if (list.length === 0) return null;
  const visible = limit ? list.slice(0, limit) : list;
  const hidden = list.length - visible.length;
  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((item, i) => (
        <Token key={`${item}-${i}`} size="sm" color={color} label={`${prefix}${item}`} />
      ))}
      {hidden > 0 && <Token size="sm" label={`+${hidden}`} />}
    </div>
  );
}

/** Skills arrive either as plain names or as { skill } documents depending on the endpoint. */
export const skillLabel = (skill) => (typeof skill === "string" ? skill : skill?.skill);
