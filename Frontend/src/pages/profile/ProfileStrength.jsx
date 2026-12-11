import { Link } from "react-router-dom";
import { ArrowRightIcon, CheckIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";

/**
 * How complete your profile is: one segment per step, then the steps, with
 * the unfinished ones as links straight to where you finish them.
 */
export default function ProfileStrength({ steps, isLoading }) {
  const done = steps.filter((s) => s.done).length;
  const complete = done === steps.length;

  return (
    <section aria-labelledby="strength-heading" className="rounded-ls-panel border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="strength-heading" className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
          Profile strength
        </h2>
        <span className="text-[14px] font-semibold tabular-nums text-ls-ink-2">
          {isLoading ? "…" : `${done} of ${steps.length}`}
        </span>
      </div>
      <p className="mt-1 text-[14.5px] text-ls-ink-2">
        {complete ? "All set. Learners have everything they need to book you." : "Complete profiles get more requests."}
      </p>
      <div aria-hidden="true" className="mt-4 flex gap-1">
        {steps.map((step) => (
          <span key={step.label} className={cn("h-2 flex-1 rounded-full", step.done && !isLoading ? "bg-ls-primary" : "bg-ls-mist")} />
        ))}
      </div>

      <ul className="mt-4 flex flex-col">
        {steps.map((step) => (
          <li key={step.label}>
            {step.done ? (
              <span className="flex items-center gap-3 py-2 text-[14.5px] text-ls-ink-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-ls-primary text-ls-on-primary">
                  <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={3} />
                </span>
                <span className="line-through decoration-ls-ink-2/40">{step.label}</span>
                <span className="sr-only">(done)</span>
              </span>
            ) : (
              <Link
                to={step.to}
                onClick={step.onClick}
                className="group flex items-center gap-3 rounded-[8px] py-2 text-[14.5px] font-semibold text-ls-ink hover:text-ls-primary"
              >
                <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-dashed border-ls-ink-2/50" />
                <span className="flex-1">{step.label}</span>
                <ArrowRightIcon aria-hidden="true" className="size-4 text-ls-ink-2 transition-transform group-hover:translate-x-0.5 group-hover:text-ls-primary" strokeWidth={2} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
