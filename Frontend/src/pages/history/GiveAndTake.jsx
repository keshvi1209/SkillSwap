import { balanceLine, formatHours, swapTotals } from "./sessionsData";

/**
 * Hours taught against hours learned across finished sessions, as one split
 * bar (solid for teaching, outlined for learning, as on the calendar).
 */
export default function GiveAndTake({ past }) {
  const totals = swapTotals(past);
  const sum = totals.taught + totals.learned;
  const taughtShare = sum ? (totals.taught / sum) * 100 : 0;

  return (
    <section
      aria-labelledby="give-take-heading"
      className="flex flex-col rounded-ls-panel border border-ls-line bg-ls-card p-6 shadow-ls-card sm:p-8"
    >
      <h2 id="give-take-heading" className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">
        Give and take
      </h2>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ls-ink-2">{balanceLine(totals)}</p>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <p className="flex items-center gap-2 text-[13.5px] font-medium text-ls-ink-2">
            <span aria-hidden="true" className="h-3 w-4 rounded-[3px] bg-ls-primary" />
            Taught
          </p>
          <p className="mt-1 font-display text-[34px] font-semibold leading-none tracking-[-0.03em] text-ls-ink">
            {formatHours(totals.taught)}
            <span className="ms-1 text-[16px] font-medium tracking-normal text-ls-ink-2">h</span>
          </p>
        </div>
        <div className="text-end">
          <p className="flex items-center justify-end gap-2 text-[13.5px] font-medium text-ls-ink-2">
            <span aria-hidden="true" className="h-3 w-4 rounded-[3px] border-2 border-ls-primary" />
            Learned
          </p>
          <p className="mt-1 font-display text-[34px] font-semibold leading-none tracking-[-0.03em] text-ls-ink">
            {formatHours(totals.learned)}
            <span className="ms-1 text-[16px] font-medium tracking-normal text-ls-ink-2">h</span>
          </p>
        </div>
      </div>

      {/* Decorative: the two numbers above carry the same information. */}
      <div aria-hidden="true" className="mb-6 mt-4 flex h-3.5 gap-1">
        {sum === 0 ? (
          <span className="flex-1 rounded-full bg-ls-mist" />
        ) : (
          <>
            {totals.taught > 0 && <span className="rounded-full bg-ls-primary" style={{ width: `${taughtShare}%` }} />}
            {totals.learned > 0 && <span className="flex-1 rounded-full border-2 border-ls-primary" />}
          </>
        )}
      </div>

      <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-ls-line pt-5">
        {[
          ["Sessions", past.length],
          ["People", totals.people],
          ["Skills", totals.skills],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] text-ls-ink-2">{label}</dt>
            <dd className="font-display text-[20px] font-semibold text-ls-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
