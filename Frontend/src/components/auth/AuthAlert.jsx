import { ExclamationCircleIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";

/** A message above the form: `tone="error"` when something failed, `"info"` for a heads-up. */
export default function AuthAlert({ tone = "error", children }) {
  const isError = tone === "error";
  const Icon = isError ? ExclamationCircleIcon : InformationCircleIcon;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-[10px] border px-4 py-3 text-[14.5px] leading-snug",
        isError
          ? "border-[var(--color-border-error)] bg-[color-mix(in_oklab,var(--color-text-error)_8%,transparent)] text-ls-ink"
          : "border-transparent bg-ls-sage text-ls-ink",
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-px size-5 shrink-0", isError ? "text-[var(--color-text-error)]" : "text-ls-primary")}
        strokeWidth={1.75}
      />
      <span>{children}</span>
    </div>
  );
}
