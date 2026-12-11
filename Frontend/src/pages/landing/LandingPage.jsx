import { MotionConfig } from "motion/react";
import ClosingCta from "./sections/ClosingCta";
import Explore from "./sections/Explore";
import Faq from "./sections/Faq";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import HowItWorks from "./sections/HowItWorks";
import Navbar from "./sections/Navbar";
import Testimonials from "./sections/Testimonials";
import TopicStrip from "./sections/TopicStrip";
import TwoSides from "./sections/TwoSides";
import WhySkillSwap from "./sections/WhySkillSwap";
import { useLandingTheme } from "./useLandingTheme";

/**
 * Public landing page ("/" when signed out, and "/welcome").
 * Design tokens: ./landing.css (scoped to .landing), mapped to Tailwind in src/index.css.
 * Copy and sample data: ./content.js. One file per section in ./sections.
 */
export default function LandingPage() {
  const { theme, toggle } = useLandingTheme();

  return (
    // Respect the OS "reduce motion" setting for every animation on the page.
    <MotionConfig reducedMotion="user">
      <div className="landing min-h-dvh overflow-x-clip" style={{ colorScheme: theme }}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-ls-control focus:bg-ls-primary focus:px-4 focus:py-2.5 focus:font-semibold focus:text-ls-on-primary"
        >
          Skip to content
        </a>
        <Navbar theme={theme} onToggleTheme={toggle} />
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <TopicStrip />
          <Explore />
          <HowItWorks />
          <TwoSides />
          <WhySkillSwap />
          <Testimonials />
          <Faq />
          <ClosingCta />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
