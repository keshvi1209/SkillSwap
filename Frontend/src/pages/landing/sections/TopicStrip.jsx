import { ArrowsRightLeftIcon } from "@heroicons/react/24/outline";
import { InfiniteSlider } from "../../../components/motion-primitives/infinite-slider";
import { topics, topicStrip } from "../content";
import { Container } from "../ui";

/**
 * Every topic members can teach, drifting slowly past, separated by the swap mark.
 * It slows under the pointer and holds still (wrapped) for reduced motion.
 * Screen readers get the plain list instead of the moving copy.
 */
export default function TopicStrip() {
  return (
    <section id="topics" aria-labelledby="topics-title" className="bg-ls-mist">
      <Container className="flex flex-col gap-4 py-8 lg:flex-row lg:items-center lg:gap-10 lg:py-10">
        <h2 id="topics-title" className="shrink-0 font-sans text-[15px] font-medium text-ls-ink-2 lg:w-40">
          {topicStrip.title}
        </h2>
        <p className="sr-only">{topics.join(", ")}.</p>

        <div
          aria-hidden="true"
          className="min-w-0 flex-1 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        >
          <InfiniteSlider gap={28} speed={36} speedOnHover={12}>
            {topics.map((topic) => (
              <span
                key={topic}
                className="flex items-center gap-7 whitespace-nowrap font-display text-[26px] font-semibold leading-none tracking-[-0.02em] text-ls-ink sm:text-[30px]"
              >
                {topic}
                <ArrowsRightLeftIcon className="size-5 text-ls-primary/60" strokeWidth={2} />
              </span>
            ))}
          </InfiniteSlider>
        </div>
      </Container>
    </section>
  );
}
