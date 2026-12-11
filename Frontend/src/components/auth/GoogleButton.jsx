import GoogleIcon from "./GoogleIcon";

/** "Continue with Google". The mark keeps Google's own colours; the button follows the brand. */
export default function GoogleButton({ onClick, isLoading = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-busy={isLoading || undefined}
      className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-ls-control border border-ls-line bg-ls-card text-[15.5px] font-semibold text-ls-ink shadow-ls-card transition-colors duration-200 ease-ls hover:border-ls-ink-2/50 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ls-primary"
    >
      {isLoading ? (
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-current border-e-transparent"
        />
      ) : (
        <GoogleIcon className="size-5" />
      )}
      Continue with Google
    </button>
  );
}
