import { cn } from "../../lib/cn";
import { statusOf } from "./requestStatus";

/** A request's status as a small pill. `sent` marks requests you sent (pending ones aren't yellow). */
export function StatusPill({ status, sent, className }) {
  const { label, tone } = statusOf(status, { sent });
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-semibold",
        tone,
        className,
      )}
    >
      {label}
    </span>
  );
}
