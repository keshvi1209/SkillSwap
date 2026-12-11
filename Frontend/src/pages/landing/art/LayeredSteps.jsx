/**
 * "Layered Steps" background generated with Haikei (https://haikei.app), 900×600,
 * three layers. The exported colours are swapped for currentColor at rising opacity,
 * so the shape follows the landing theme in light and dark mode.
 *
 * Stepped shapes stretch cleanly, so preserveAspectRatio="none" lets the parent set
 * any height. Purely decorative.
 */
const LAYERS = [
  "M0 272L129 272L129 365L257 365L257 293L386 293L386 315L514 315L514 268L643 268L643 265L771 265L771 298L900 298L900 600L0 600Z",
  "M0 453L129 453L129 354L257 354L257 396L386 396L386 428L514 428L514 456L643 456L643 437L771 437L771 405L900 405L900 600L0 600Z",
  "M0 488L129 488L129 536L257 536L257 511L386 511L386 535L514 535L514 457L643 457L643 457L771 457L771 504L900 504L900 600L0 600Z",
];

export default function LayeredSteps({ className, opacities = [0.12, 0.22, 0.36] }) {
  return (
    <svg
      className={className}
      viewBox="0 260 900 340"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {LAYERS.map((d, i) => (
        <path key={d} d={d} fill="currentColor" fillOpacity={opacities[i]} />
      ))}
    </svg>
  );
}
