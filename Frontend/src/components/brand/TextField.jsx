import { useId } from "react";
import { cn } from "../../lib/cn";

/**
 * A labelled text input in the app's style. `badge` sits beside the label
 * (who can see the field, say); `hint` or `error` goes underneath.
 * `readOnly` fields read as plain values on a tinted background.
 */
export default function TextField({ id: givenId, label, badge, hint, error, readOnly = false, className, ...inputProps }) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const msgId = `${id}-msg`;
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} className="text-[14px] font-semibold text-ls-ink">
          {label}
        </label>
        {badge}
      </div>
      <input
        id={id}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? msgId : undefined}
        className={cn(
          "mt-2 block h-11 w-full rounded-[10px] border px-3.5 text-[15px] text-ls-ink placeholder:text-ls-ink-2/70",
          "focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary",
          readOnly ? "border-transparent bg-ls-mist text-ls-ink-2" : "bg-ls-card",
          !readOnly && (error ? "border-[var(--color-border-error)]" : "border-ls-line"),
        )}
        {...inputProps}
      />
      {(hint || error) && (
        <p id={msgId} className={cn("mt-1.5 text-[13px]", error ? "text-[var(--color-text-error)]" : "text-ls-ink-2")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
