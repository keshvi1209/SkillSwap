/** The page title and one line under it. */
export function AuthHeading({ title, subtitle }) {
  return (
    <div>
      <h1 className="font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-ls-ink sm:text-[38px]">
        {title}
      </h1>
      <p className="mt-2.5 text-[16px] leading-relaxed text-ls-ink-2">{subtitle}</p>
    </div>
  );
}

/** "or use your email" between the Google button and the form. */
export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4" role="separator" aria-label="or">
      <span aria-hidden="true" className="h-px flex-1 bg-ls-line" />
      <span aria-hidden="true" className="text-[13.5px] text-ls-ink-2">
        or use your email
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-ls-line" />
    </div>
  );
}
