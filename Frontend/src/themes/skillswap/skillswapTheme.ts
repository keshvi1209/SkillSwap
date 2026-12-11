import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

/**
 * SkillSwap brand theme, matching the public landing page
 * (src/pages/landing/landing.css): evergreen accent (mint in dark mode),
 * neutral greys, Schibsted Grotesk headings over Figtree body text, and a
 * restrained 5 / 10 / 15px corner scale. Highlighter yellow is kept for the one
 * thing that needs attention: pending requests (Badge variant="highlight").
 *
 * Rebuild after editing:
 *   npx astryx theme build src/themes/skillswap/skillswapTheme.ts
 * Schibsted Grotesk is loaded by index.html; Figtree by the neutral theme's fonts.css.
 */
export const skillswapTheme = defineTheme({
  extends: neutralTheme,
  name: 'skillswap',
  color: {
    accent: ['#11624F', '#5FCCA8'],
    neutralStyle: 'neutral',
  },
  // inner 5, element 10 (buttons, inputs), container 15 (cards, panels)
  radius: {base: 5, multiplier: 1},
  // A roomier scale than the dense default: 15px body, larger headings.
  typography: {
    scale: {base: 15, ratio: 1.22},
    body: {
      family: 'Figtree',
      fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    heading: {
      family: 'Schibsted Grotesk',
      fallbacks: 'Figtree, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      weight: 'semibold',
    },
  },
  // Pin the landing page's exact evergreen / mint (the generated scale nudges
  // the seed for contrast); on-accent is set with it so the pair stays in step.
  tokens: {
    '--color-accent': ['#11624F', '#5FCCA8'],
    '--color-on-accent': ['#FFFFFF', '#0B3F33'],
  },
  localTokens: {
    '--color-highlight': ['#FFD84D', '#F2CC45'],
    '--color-on-highlight': '#121614',
  },
  components: {
    // Selected sidebar link: a soft evergreen tint with brand-coloured text,
    // like the landing nav's hover pill.
    'side-nav-item': {
      'selected:selected': {
        backgroundColor: 'color-mix(in srgb, var(--color-accent) 12%, transparent)',
        color: 'var(--color-text-accent)',
        fontWeight: '600',
      },
    },
    badge: {
      'variant:highlight': {
        backgroundColor: 'var(--color-highlight)',
        color: 'var(--color-on-highlight)',
      },
    },
  },
});
