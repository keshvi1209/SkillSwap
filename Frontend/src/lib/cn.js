import classNames from "classnames";

/**
 * Joins class names, skipping falsy values. Motion Primitives components import a
 * `cn` helper; this one reuses `classnames` (already a dependency) instead of adding
 * tailwind-merge, so callers should not pass two classes that set the same property.
 */
export const cn = classNames;
