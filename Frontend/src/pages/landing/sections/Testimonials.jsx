import { useLocation } from "react-router-dom";
import { StarIcon } from "@heroicons/react/20/solid";
import { cn } from "../../../lib/cn";
import { testimonials } from "../content";
import { previewTestimonials } from "../testimonials.preview";
import { Container, Reveal } from "../ui";

function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function Stars({ rating }) {
  return (
    <div role="img" aria-label={`Rated ${rating} out of 5`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          aria-hidden="true"
          className={cn("size-[18px]", n <= rating ? "text-ls-primary" : "text-ls-line")}
        />
      ))}
    </div>
  );
}

/**
 * One quote, pinned like a notice: the review on top, and who said it on the
 * perforated tear-off strip at the bottom (the same edge the session cards use).
 */
function QuoteCard({ item, lead = false }) {
  const context =
    item.role === "teacher" ? `Taught ${item.skill} to ${item.with}` : `Learned ${item.skill} from ${item.with}`;

  return (
    <figure
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-ls-card border shadow-ls-card",
        lead ? "border-transparent bg-ls-mist" : "border-ls-line bg-ls-card",
      )}
    >
      <div className={cn("flex flex-col gap-4 p-6 sm:p-7", lead && "gap-6 lg:p-9")}>
        <Stars rating={item.rating} />
        <blockquote>
          {/* Type sits on the <p>: the app's base styles set p's font directly. */}
          <p
            className={cn(
              "text-ls-ink",
              lead
                ? "font-display text-[clamp(1.375rem,1vw+1rem,1.875rem)] font-medium leading-[1.3] tracking-[-0.015em] [text-indent:-0.4em]"
                : "text-[17px] leading-relaxed",
            )}
          >
            “{item.quote}”
          </p>
        </blockquote>
      </div>
      <figcaption
        className={cn(
          "mt-auto flex items-center gap-3 border-t-2 border-dashed px-6 py-4 sm:px-7",
          lead ? "border-ls-ink-2/20 lg:px-9 lg:py-5" : "border-ls-line",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
            lead ? "bg-ls-primary text-ls-on-primary" : "bg-ls-sage text-ls-primary",
          )}
        >
          {initials(item.name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold text-ls-ink">{item.name}</span>
          <span className="text-sm text-ls-ink-2">{context}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * "What members say". Renders nothing until real, permitted quotes are added to
 * `testimonials.items` in content.js. In development, /welcome?preview-testimonials
 * fills it with clearly labelled placeholders so the layout can be checked.
 */
export default function Testimonials() {
  const { search } = useLocation();
  const preview =
    import.meta.env.DEV && testimonials.items.length === 0 && new URLSearchParams(search).has("preview-testimonials");
  const items = preview ? previewTestimonials : testimonials.items;

  if (items.length === 0) return null;

  const [lead, ...rest] = items;
  const single = rest.length === 0;

  return (
    <section id="stories" aria-labelledby="stories-title" className="bg-ls-bg">
      <Container className="py-24 lg:py-32">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2
            id="stories-title"
            className="max-w-[16ch] text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {testimonials.title}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-ls-ink-2">{testimonials.intro}</p>
        </Reveal>

        {preview && (
          <p className="mt-8 rounded-ls-control border-2 border-dashed border-ls-ink-2/40 px-4 py-3 text-sm text-ls-ink-2">
            <strong className="font-semibold text-ls-ink">Design preview, placeholder quotes.</strong> Only shown in
            development. In production this section stays hidden until real quotes are added to content.js.
          </p>
        )}

        {/*
          The first quote leads: a tall card on the left from lg, full width above.
          The rest sit in an even two-column grid; an odd one out takes the full row.
        */}
        <div className={cn("mt-12 grid gap-5", !single && "lg:grid-cols-12")}>
          <Reveal className={cn("flex", single ? "max-w-3xl" : "lg:col-span-5")}>
            <QuoteCard item={lead} lead />
          </Reveal>
          {rest.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
              {rest.map((item, i) => (
                <Reveal key={`${item.name}-${i}`} delay={0.06 + (i % 2) * 0.06} className="flex">
                  <QuoteCard item={item} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
