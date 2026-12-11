import { useId, useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";

/** A password input in the brand style, with a button to show what you typed. */
export default function PasswordField({ label = "Password", hint, error, className, ...inputProps }) {
  const id = useId();
  const msgId = `${id}-msg`;
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[14px] font-semibold text-ls-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={hint || error ? msgId : undefined}
          className={cn(
            "block h-11 w-full rounded-[10px] border bg-ls-card pe-12 ps-3.5 text-[15px] text-ls-ink placeholder:text-ls-ink-2/70",
            "focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary",
            error ? "border-[var(--color-border-error)]" : "border-ls-line",
          )}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setIsVisible((v) => !v)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-controls={id}
          className="absolute end-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-[8px] text-ls-ink-2 transition-colors hover:bg-ls-mist hover:text-ls-ink focus-visible:outline-2 focus-visible:outline-ls-primary"
        >
          {isVisible ? (
            <EyeSlashIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          ) : (
            <EyeIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          )}
        </button>
      </div>
      {(hint || error) && (
        <p id={msgId} className={cn("mt-1.5 text-[13px]", error ? "text-[var(--color-text-error)]" : "text-ls-ink-2")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
