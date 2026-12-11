import { StarIcon } from "@heroicons/react/24/solid";
import { Initials } from "../brand/AppPage";
import { cn } from "../../lib/cn";
import { displayName } from "../../lib/format";
import { timeAgo } from "../../lib/time";

const average = (list) => (list.length ? list.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / list.length : 0);

/** Five stars filled to `rating` (rounded to the nearest whole star). Decorative: say the number in text too. */
export function Stars({ rating, className }) {
  const filled = Math.round(rating);
  return (
    <span aria-hidden="true" className={cn("inline-flex", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon key={star} className={cn("size-[1em]", star <= filled ? "text-ls-highlight" : "text-ls-ink-2/25")} />
      ))}
    </span>
  );
}

/**
 * Reviews at a glance: the average, how the stars split from 5 down to 1, and
 * the latest few reviews. `limit` caps the list; `footer` goes underneath it.
 */
export default function ReviewsSummary({ feedbacks = [], limit = 3, emptyText = "No reviews yet.", footer }) {
  if (feedbacks.length === 0) {
    return <p className="text-[15px] text-ls-ink-2">{emptyText}</p>;
  }
  const avg = average(feedbacks);
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: feedbacks.filter((r) => Math.round(Number(r.rating)) === star).length,
  }));
  const latest = [...feedbacks]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, limit);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-6">
        <div className="shrink-0 text-center">
          <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.03em] text-ls-ink">
            {avg.toFixed(1)}
          </p>
          <Stars rating={avg} className="mt-2 text-[16px]" />
          <p className="mt-1 text-[13px] text-ls-ink-2">
            {feedbacks.length} {feedbacks.length === 1 ? "review" : "reviews"}
            <span className="sr-only">, averaging {avg.toFixed(1)} out of 5</span>
          </p>
        </div>
        <ul aria-label="Ratings by stars" className="flex min-w-0 flex-1 flex-col gap-1">
          {counts.map(({ star, n }) => (
            <li key={star} className="flex items-center gap-2 text-[13px] tabular-nums text-ls-ink-2">
              <span className="w-3 text-end" aria-hidden="true">
                {star}
              </span>
              <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-ls-mist">
                <span
                  className="block h-full rounded-full bg-ls-highlight"
                  style={{ width: `${(n / feedbacks.length) * 100}%` }}
                />
              </span>
              <span className="w-5" aria-hidden="true">
                {n}
              </span>
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}: {n}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="flex flex-col divide-y divide-ls-line border-t border-ls-line">
        {latest.map((review, i) => {
          const author = displayName(review.student?.name || review.userName || "Member");
          return (
            <li key={review._id ?? i} className="flex gap-3 py-4">
              <Initials name={author} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="text-[14.5px] font-semibold text-ls-ink">{author}</span>
                  <Stars rating={Number(review.rating) || 0} className="text-[13px]" />
                  <span className="sr-only">rated {review.rating} out of 5</span>
                  {review.createdAt && <span className="text-[13px] text-ls-ink-2">{timeAgo(review.createdAt)}</span>}
                </div>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ls-ink">{review.comment}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {footer}
    </div>
  );
}
