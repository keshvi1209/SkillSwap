// Small building blocks shared by every landing section.
import { Link } from "react-router-dom";
import { InView } from "../../components/motion-primitives/in-view";
import { cn } from "../../lib/cn";

const revealVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

/** Fades and lifts its content once, the first time it scrolls into view. */
export function Reveal({ as = "div", delay = 0, className, children, ...rest }) {
  return (
    <InView
      as={as}
      once
      variants={revealVariants}
      viewOptions={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </InView>
  );
}

/**
 * Page-width wrapper: up to 1600px wide, with 16 / 24 / 40 / 56px gutters.
 * Phone and tablet gutters match TabList's edge bleed (-mx-4 / -mx-6).
 */
export function Container({ as: Tag = "div", className, children, ...rest }) {
  return (
    <Tag className={cn("mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:px-14", className)} {...rest}>
      {children}
    </Tag>
  );
}

const variants = {
  primary: "bg-ls-primary text-ls-on-primary hover:bg-ls-primary-hover",
  secondary: "border border-ls-line bg-ls-card text-ls-ink hover:border-ls-ink-2/50",
  ghost: "text-ls-ink-2 hover:text-ls-ink",
  // Highlighter yellow. Reserved for the one most important action (the closing CTA).
  highlight:
    "bg-ls-highlight text-ls-on-highlight hover:bg-[color-mix(in_oklab,var(--ls-highlight),#000_7%)]",
};

const sizes = {
  sm: "h-10 px-3 text-[15px] sm:px-4",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
  xl: "h-14 px-7 text-[17px]",
};

/**
 * A link styled as a button. Pass `to` for an app route (client-side navigation)
 * or `href` for an in-page anchor. `icon` renders after the label and nudges
 * right on hover.
 */
export function ButtonLink({ to, href, variant = "primary", size = "md", icon: IconComp, className, children, ...rest }) {
  const classes = cn(
    "group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-ls-control font-semibold",
    "transition-colors duration-200 ease-ls",
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {children}
      {IconComp && (
        <IconComp
          aria-hidden="true"
          className="size-[18px] transition-transform duration-200 ease-ls group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      )}
    </>
  );

  return to ? (
    <Link to={to} className={classes} {...rest}>
      {content}
    </Link>
  ) : (
    <a href={href} className={classes} {...rest}>
      {content}
    </a>
  );
}
