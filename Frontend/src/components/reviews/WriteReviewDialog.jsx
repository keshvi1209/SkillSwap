import { useId, useState } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import BrandButton from "../brand/BrandButton";
import BrandDialog from "../brand/BrandDialog";
import { Initials } from "../brand/AppPage";
import { cn } from "../../lib/cn";
import { errorMessage, useNotify } from "../../lib/notify";
import api from "../../services/api";

const WORDS = ["", "Not great", "Okay", "Good", "Really good", "Excellent"];
const MAX_LENGTH = 600;

/**
 * Stars as real radio buttons (arrow keys move between them), drawn as one
 * row that fills up to the hovered or chosen star.
 */
function StarPicker({ value, onChange }) {
  const name = useId();
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <fieldset>
      <legend className="text-[14px] font-semibold text-ls-ink">Your rating</legend>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} className="cursor-pointer p-0.5" onMouseEnter={() => setHovered(star)}>
              <input
                type="radio"
                name={name}
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
                className="peer sr-only"
              />
              <StarIcon
                aria-hidden="true"
                className={cn(
                  "size-8 rounded-[6px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ls-primary",
                  star <= shown ? "text-ls-highlight" : "text-ls-ink-2/30",
                )}
              />
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}, {WORDS[star].toLowerCase()}
              </span>
            </label>
          ))}
        </div>
        <span aria-hidden="true" className="text-[14px] font-medium text-ls-ink-2">
          {WORDS[shown]}
        </span>
      </div>
    </fieldset>
  );
}

/**
 * Review a teacher after learning from them: stars and a few words, posted to
 * their public profile. One review per teacher; `onPosted` gets the review.
 */
export default function WriteReviewDialog({ teacher, skill, onClose, onPosted }) {
  const notify = useNotify();
  const fieldId = useId();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const close = () => {
    setRating(5);
    setComment("");
    setError("");
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) {
      setError("Say a few words about how it went.");
      return;
    }
    setIsPosting(true);
    try {
      const res = await api.post(`/feedback/${teacher.id}`, { rating, comment: comment.trim() });
      notify.success(`Thanks, your review of ${teacher.name} is posted`);
      onPosted(res.data?.feedback ?? { rating });
      close();
    } catch (err) {
      const message = errorMessage(err, "Couldn't post your review. Please try again.");
      // Already reviewed elsewhere: treat it as done.
      if (/already/i.test(message)) {
        onPosted({ rating: null });
        close();
        notify.success(`You've already reviewed ${teacher.name}`);
      } else {
        setError(message);
      }
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <BrandDialog isOpen={Boolean(teacher)} onClose={close} title={teacher ? `Review ${teacher.name}` : "Write a review"}>
      {teacher && (
        <form onSubmit={submit} noValidate>
          <div className="p-6 pe-14">
            <div className="flex items-center gap-3">
              <Initials name={teacher.name} size="sm" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-primary">Review your teacher</p>
                <h2 className="truncate font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ls-ink">
                  {teacher.name}
                </h2>
              </div>
            </div>
            {skill && <p className="mt-3 text-[14.5px] text-ls-ink-2">For {skill}. It appears on their public profile.</p>}

            <div className="mt-6 flex flex-col gap-5">
              <StarPicker value={rating} onChange={setRating} />

              <div>
                <label htmlFor={fieldId} className="text-[14px] font-semibold text-ls-ink">
                  How did it go?
                </label>
                <textarea
                  id={fieldId}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setError("");
                  }}
                  rows={4}
                  maxLength={MAX_LENGTH}
                  aria-invalid={Boolean(error)}
                  aria-describedby={`${fieldId}-hint`}
                  placeholder="What did you learn? Would you book them again?"
                  className={cn(
                    "mt-2 block w-full resize-none rounded-[10px] border bg-ls-card px-3.5 py-3 text-[15px] leading-relaxed text-ls-ink placeholder:text-ls-ink-2/70 [field-sizing:content] min-h-28",
                    "focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary",
                    error ? "border-[var(--color-border-error)]" : "border-ls-line",
                  )}
                />
                <p id={`${fieldId}-hint`} className="mt-1.5 flex justify-between gap-3 text-[13px]">
                  <span className={error ? "text-[var(--color-text-error)]" : "text-ls-ink-2"}>
                    {error || "Be specific and kind. It helps the next learner."}
                  </span>
                  <span className="shrink-0 tabular-nums text-ls-ink-2">
                    {comment.length}/{MAX_LENGTH}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-ls-line p-4">
            <BrandButton variant="ghost" onClick={close}>
              Cancel
            </BrandButton>
            <BrandButton type="submit" isLoading={isPosting} disabled={isPosting}>
              Post review
            </BrandButton>
          </div>
        </form>
      )}
    </BrandDialog>
  );
}
