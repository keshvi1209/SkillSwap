import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

const variants = {
  primary: "bg-ls-primary text-ls-on-primary hover:bg-ls-primary-hover",
  secondary: "border border-ls-line bg-ls-card text-ls-ink hover:border-ls-ink-2/50",
  ghost: "text-ls-ink-2 hover:bg-ls-mist hover:text-ls-ink",
  // Highlighter yellow: only for the one action that matters most on a screen.
  highlight: "bg-ls-highlight text-ls-on-highlight hover:bg-[color-mix(in_oklab,var(--ls-highlight),#000_7%)]",
  // Mint, for the main action on a deep evergreen panel.
  onDeep: "bg-brand-mint text-brand-deep hover:brightness-105",
  danger:
    "border border-ls-line bg-ls-card text-[var(--color-text-error)] hover:border-[var(--color-border-error)]",
};

const sizes = {
  sm: "h-9 gap-1.5 px-3.5 text-[14px]",
  md: "h-11 gap-2 px-5 text-[15px]",
  lg: "h-12 gap-2 px-6 text-base",
};

const iconSizes = { sm: "size-4", md: "size-[18px]", lg: "size-5" };

/**
 * The redesigned app's button, matching the landing page's. Renders a router
 * link with `to`, a plain link with `href`, otherwise a <button>. `icon` sits
 * before the label, `iconEnd` after it (and nudges right on hover).
 */
export default function BrandButton({
  to,
  href,
  variant = "primary",
  size = "md",
  icon: StartIcon,
  iconEnd: EndIcon,
  isLoading = false,
  disabled = false,
  fullWidth = false,
  type = "button",
  className,
  children,
  ...rest
}) {
  const classes = cn(
    "group inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-ls-control font-semibold",
    "transition-colors duration-200 ease-ls disabled:cursor-not-allowed disabled:opacity-55",
    variants[variant],
    sizes[size],
    fullWidth && "w-full",
    className,
  );
  const iconClass = cn("shrink-0", iconSizes[size]);
  const content = (
    <>
      {isLoading ? (
        <span
          aria-hidden="true"
          className={cn(iconClass, "animate-spin rounded-full border-2 border-current border-e-transparent")}
        />
      ) : (
        StartIcon && <StartIcon aria-hidden="true" className={iconClass} strokeWidth={2} />
      )}
      {children}
      {EndIcon && (
        <EndIcon
          aria-hidden="true"
          className={cn(iconClass, "transition-transform duration-200 ease-ls group-hover:translate-x-0.5")}
          strokeWidth={2}
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...rest}>
      {content}
    </button>
  );
}
