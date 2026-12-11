import { useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../components/motion-primitives/accordion";
import { faq } from "../content";
import { Container, Reveal } from "../ui";

/**
 * FAQ: heading on the left (sticky from lg), one-open-at-a-time accordion on the right.
 * The first answer starts open so the pattern is obvious. Triggers sit inside h3s
 * for heading navigation; Arrow Up/Down, Home and End move between questions.
 */
export default function Faq() {
  const [open, setOpen] = useState(faq.items[0].id);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      // A hairline only when the section above is also white (the testimonials, once they're live).
      className="bg-ls-bg [section.bg-ls-bg+&]:border-t [section.bg-ls-bg+&]:border-ls-line"
    >
      <Container className="grid gap-10 py-24 lg:grid-cols-12 lg:gap-8 lg:py-32">
        <Reveal className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
          <h2
            id="faq-title"
            className="max-w-[12ch] text-[clamp(2rem,2.4vw+1rem,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
          >
            {faq.title}
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-ls-ink-2">{faq.intro}</p>
        </Reveal>

        <Reveal delay={0.06} className="lg:col-span-7 lg:col-start-6">
          <Accordion
            expandedValue={open}
            onValueChange={setOpen}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-ls-line"
          >
            {faq.items.map((item) => (
              <AccordionItem key={item.id} value={item.id} className="border-b border-ls-line">
                <h3 className="m-0">
                  <AccordionTrigger className="flex w-full cursor-pointer items-start justify-between gap-6 rounded-[8px] py-6 text-start font-display text-[clamp(1.0625rem,0.4vw+1rem,1.25rem)] font-semibold leading-snug text-ls-ink transition-colors duration-200 ease-ls hover:text-ls-primary">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="mt-[-2px] flex size-8 shrink-0 items-center justify-center rounded-full border border-ls-line text-ls-ink-2 transition-[transform,background-color,border-color,color] duration-300 ease-ls group-hover:border-ls-primary/40 group-hover:text-ls-primary group-data-[expanded]:rotate-45 group-data-[expanded]:border-transparent group-data-[expanded]:bg-ls-primary group-data-[expanded]:text-ls-on-primary"
                    >
                      <PlusIcon className="size-4" strokeWidth={2} />
                    </span>
                  </AccordionTrigger>
                </h3>
                <AccordionContent>
                  <p className="max-w-[60ch] pb-7 text-[17px] sm:pe-14 leading-relaxed text-ls-ink-2">{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  );
}
