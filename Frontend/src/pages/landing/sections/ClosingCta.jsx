import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { Magnetic } from "../../../components/motion-primitives/magnetic";
import LayeredSteps from "../art/LayeredSteps";
import { closingCta } from "../content";
import { ButtonLink, Container, Reveal } from "../ui";

/**
 * Closing call to action: a deep evergreen panel (the same in both themes) with the
 * Haikei layered steps rising from the bottom, and the page's only yellow button.
 * The button drifts gently toward a mouse pointer (Magnetic; off for touch and
 * reduced motion).
 */
export default function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-ls-bg pb-16 lg:pb-24">
      <Container>
        <Reveal className="ls-on-deep-surface relative isolate overflow-hidden rounded-ls-panel bg-ls-deep px-6 shadow-ls-panel pb-40 pt-20 text-center sm:px-12 sm:pb-44 lg:pb-52 lg:pt-28">
          <LayeredSteps
            className="absolute inset-x-0 bottom-0 -z-10 h-28 w-full sm:h-32 lg:h-40 text-ls-on-deep-2"
            opacities={[0.06, 0.1, 0.15]}
          />

          <h2
            id="cta-title"
            className="mx-auto text-[clamp(2rem,3.4vw+1rem,4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ls-on-deep"
          >
            {/* One sentence per line, so a narrow screen never breaks across the two. */}
            {closingCta.titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ls-on-deep-2">{closingCta.body}</p>

          {/* The padded wrapper is Magnetic's action area, so the pull starts just before the edge. */}
          <div className="mt-10 inline-flex p-5">
            <Magnetic
              actionArea="parent"
              intensity={0.3}
              range={140}
              springOptions={{ stiffness: 180, damping: 18, mass: 0.4 }}
            >
              <ButtonLink to={closingCta.cta.to} variant="highlight" size="xl" icon={ArrowRightIcon}>
                {closingCta.cta.label}
              </ButtonLink>
            </Magnetic>
          </div>

          <p className="mt-1 text-[15px] text-ls-on-deep-2">
            {closingCta.signIn.prompt}{" "}
            <Link
              to={closingCta.signIn.to}
              className="rounded-[4px] font-semibold text-ls-on-deep underline decoration-ls-on-deep/40 underline-offset-4 transition-colors duration-200 ease-ls hover:decoration-ls-on-deep"
            >
              {closingCta.signIn.label}
            </Link>
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
