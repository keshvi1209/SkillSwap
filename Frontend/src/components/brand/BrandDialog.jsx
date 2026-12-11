import { useEffect, useId, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { cn } from "../../lib/cn";

/**
 * A centred modal on the native <dialog>: focus is trapped and restored by the
 * browser, Escape and the backdrop close it. `title` labels it; the body is free.
 * `size="lg"` is for forms: wider, and its content can scroll inside the screen.
 */
export default function BrandDialog({ isOpen, onClose, title, size = "md", children, className }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => isOpen && onClose()}
      // A click on the dialog box itself (not its content) is the backdrop.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cn(
        "m-auto max-w-none overflow-visible bg-transparent p-0 text-ls-ink backdrop:bg-black/50",
        "opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-200 ease-out open:opacity-100",
        "translate-y-2 open:translate-y-0 starting:open:translate-y-2 starting:open:opacity-0 motion-reduce:transition-none",
        size === "lg" ? "w-[min(640px,calc(100vw-2rem))]" : "w-[min(440px,calc(100vw-2rem))]",
        className,
      )}
    >
      {isOpen && (
        <div
          className={cn(
            "relative rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-panel",
            size === "lg" && "flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden",
          )}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute end-3 top-3 z-10 flex size-9 items-center justify-center rounded-full text-ls-ink-2 transition-colors hover:bg-ls-mist hover:text-ls-ink"
          >
            <XMarkIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">Close</span>
          </button>
          <span id={titleId} className="sr-only">
            {title}
          </span>
          {children}
        </div>
      )}
    </dialog>
  );
}
