import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, SectionHeading } from "../../components/brand/AppPage";
import BookingDialog from "../../components/booking/BookingDialog";
import ReviewsSummary from "../../components/reviews/ReviewsSummary";
import WriteReviewDialog from "../../components/reviews/WriteReviewDialog";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { displayName } from "../../lib/format";
import { chatPath } from "../../lib/navigation";
import api from "../../services/api";
import { LearnCard, TeachCard } from "../skills/MySkillCards";
import ProfileHero from "./ProfileHero";

const REVIEWS_SHOWN = 4;
const norm = (s) => String(s || "").trim().toLowerCase();
/** Loose skill match: same name, or one contains the other ("Spanish" ~ "Conversational Spanish"). */
const sameSkill = (a, b) => {
  const x = norm(a);
  const y = norm(b);
  return Boolean(x && y) && (x === y || (Math.min(x.length, y.length) >= 4 && (x.includes(y) || y.includes(x))));
};

const onDeep =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-ls-control sm:flex-none px-5 text-[15px] font-semibold transition-[filter,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ls-on-deep";

function YouTeachThis() {
  return (
    <span className="rounded-full bg-ls-highlight px-2 py-0.5 text-[12px] font-semibold text-ls-on-highlight">
      You teach this
    </span>
  );
}

/** What each of you could teach the other, from both people's skill lists. */
function SwapFit({ name, youTeach, theyTeach }) {
  const first = name.split(" ")[0];
  const twoWay = youTeach.length > 0 && theyTeach.length > 0;
  return (
    <section aria-labelledby="fit-heading" className="rounded-ls-panel border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6">
      <h2 id="fit-heading" className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
        Swap fit
      </h2>
      <p className="mt-1 text-[14.5px] text-ls-ink-2">
        {twoWay
          ? `A two-way swap: you each have something the other wants.`
          : youTeach.length || theyTeach.length
            ? "One way so far. Swaps work best both ways."
            : `No overlap yet. You can still ask ${first} for a session.`}
      </p>
      {(youTeach.length > 0 || theyTeach.length > 0) && (
        <dl className="mt-4 flex flex-col gap-3">
          {theyTeach.length > 0 && (
            <div className="rounded-[10px] bg-ls-sage/60 p-3.5">
              <dt className="text-[13px] font-semibold text-ls-primary">{first} could teach you</dt>
              <dd className="mt-0.5 text-[15px] font-semibold text-ls-ink">{theyTeach.join(", ")}</dd>
            </div>
          )}
          {youTeach.length > 0 && (
            <div className="rounded-[10px] border-2 border-ls-primary p-3.5">
              <dt className="text-[13px] font-semibold text-ls-primary">You could teach {first}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold text-ls-ink">{youTeach.join(", ")}</dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}

function Contact({ person, phone }) {
  const rows = [
    { icon: EnvelopeIcon, label: "Email", value: person.email, href: `mailto:${person.email}` },
    phone && { icon: PhoneIcon, label: "Phone", value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    person.location && { icon: MapPinIcon, label: "Location", value: person.location },
  ].filter(Boolean);
  return (
    <section aria-labelledby="contact-heading" className="rounded-ls-panel border border-ls-line bg-ls-card p-5 shadow-ls-card sm:p-6">
      <h2 id="contact-heading" className="font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
        Contact
      </h2>
      <dl className="mt-4 flex flex-col gap-3.5">
        {rows.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="flex items-start gap-3">
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ls-ink-2" strokeWidth={1.75} />
            <div className="min-w-0">
              <dt className="text-[13px] text-ls-ink-2">{label}</dt>
              <dd className="break-words text-[15px] font-medium text-ls-ink">
                {href ? (
                  <a href={href} className="underline-offset-4 hover:text-ls-primary hover:underline">
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * Another member's profile: who they are, what they teach (each bookable),
 * what they want to learn (marked where you could teach it), how well your
 * skills fit, reviews, and how to reach them. Your own id shows a preview.
 */
export default function UserProfilePage() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [searchParams] = useSearchParams();
  const [person, setPerson] = useState(null);
  const [error, setError] = useState("");
  const [feedbacks, setFeedbacks] = useState(null);
  const [mine, setMine] = useState({ teach: [], learn: [] });
  const [booking, setBooking] = useState(null); // { skill } while the booking dialog is open
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const reviewsRef = useRef(null);
  const isMe = id === me.id;

  const loadReviews = () =>
    api
      .get(`/feedback/${id}`)
      .then(({ data }) => setFeedbacks(data?.success ? data.feedbacks ?? [] : []))
      .catch(() => setFeedbacks([]));

  useEffect(() => {
    let cancelled = false;
    setPerson(null);
    setError("");
    setFeedbacks(null);
    api
      .get(`/getusercompletedetails/${id}`)
      .then(({ data }) => !cancelled && setPerson({ ...data, name: displayName(data.name) }))
      .catch(
        (err) =>
          !cancelled &&
          setError(err.response?.status === 404 ? "This member doesn't exist." : "We couldn't load this profile."),
      );
    api
      .get(`/feedback/${id}`)
      .then(({ data }) => !cancelled && setFeedbacks(data?.success ? data.feedbacks ?? [] : []))
      .catch(() => !cancelled && setFeedbacks([]));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Your own skills, to show how the two of you fit.
  useEffect(() => {
    if (isMe) return;
    let cancelled = false;
    Promise.allSettled([api.get("/getcanteachskills"), api.get("/gettolearnskills")]).then(([teach, learn]) => {
      if (cancelled) return;
      setMine({
        teach: teach.status === "fulfilled" ? (teach.value.data?.canTeach ?? []).map((s) => s.skill) : [],
        learn: learn.status === "fulfilled" ? (learn.value.data?.toLearn ?? []).map((s) => s.skill) : [],
      });
    });
    return () => {
      cancelled = true;
    };
  }, [isMe]);

  // Links like ?tab=reviews land on the reviews.
  useEffect(() => {
    if (person && feedbacks && searchParams.get("tab") === "reviews") {
      reviewsRef.current?.scrollIntoView({ block: "start" });
    }
  }, [person, feedbacks, searchParams]);

  if (error) {
    return (
      <AppPage>
        <div className="rounded-ls-panel border border-ls-line bg-ls-card p-8 text-center">
          <p className="font-display text-[22px] font-semibold text-ls-ink">{error}</p>
          <BrandButton to="/" variant="secondary" className="mt-5">
            Back to Discover
          </BrandButton>
        </div>
      </AppPage>
    );
  }

  if (!person) {
    return (
      <AppPage>
        <div className="h-[220px] animate-pulse rounded-ls-panel bg-ls-mist" />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-64 animate-pulse rounded-ls-card bg-ls-mist" />
          <div className="h-64 animate-pulse rounded-ls-card bg-ls-mist" />
        </div>
      </AppPage>
    );
  }

  const teaches = person.canTeach ?? [];
  const learns = person.toLearn ?? [];
  const reviews = feedbacks ?? [];
  const avg = reviews.length ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length : 0;
  const phone = person.phone && person.phone !== "Not provided" ? person.phone : "";
  const first = person.name.split(" ")[0];
  const myReview = reviews.find((r) => String(r.student?._id ?? r.student) === String(me.id));

  const youTeach = learns.filter((s) => mine.teach.some((t) => sameSkill(t, s.skill))).map((s) => s.skill);
  const theyTeach = teaches.filter((s) => mine.learn.some((l) => sameSkill(l, s.skill))).map((s) => s.skill);

  return (
    <AppPage>
      {isMe && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-ls-card bg-ls-sage px-5 py-3.5">
          <p className="text-[15px] font-semibold text-ls-ink">This is your public profile. Other members see it without the Edit links.</p>
          <div className="flex gap-2">
            <BrandButton to="/profile" variant="secondary" size="sm">
              Edit profile
            </BrandButton>
            <BrandButton to="/app" variant="secondary" size="sm">
              Edit skills
            </BrandButton>
          </div>
        </div>
      )}

      <ProfileHero
        label={`${person.name}'s profile`}
        name={person.name}
        place={person.location}
        stats={[
          { label: "Rating", value: reviews.length ? avg.toFixed(1) : "New" },
          { label: "Reviews", value: feedbacks ? reviews.length : "–" },
          { label: "Teaches", value: teaches.length },
          { label: "Learning", value: learns.length },
        ]}
        actions={
          !isMe && (
            <>
              {teaches.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBooking({ skill: teaches[0] })}
                  className={cn(onDeep, "bg-brand-mint text-brand-deep hover:brightness-105")}
                >
                  <CalendarDaysIcon aria-hidden="true" className="size-[18px]" strokeWidth={2} />
                  Ask for a session
                </button>
              )}
              <Link
                to={chatPath(person.email, person.name)}
                className={cn(onDeep, "border border-brand-line-on-deep text-ls-on-deep hover:bg-white/[0.06]")}
              >
                <ChatBubbleLeftRightIcon aria-hidden="true" className="size-[18px]" strokeWidth={2} />
                Message
              </Link>
            </>
          )
        }
      />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-12">
        <div className="flex min-w-0 flex-col gap-12">
          <section aria-labelledby="teaches-heading" className="flex flex-col gap-5">
            <SectionHeading
              id="teaches-heading"
              title={isMe ? "You teach" : `${first} teaches`}
              description={isMe ? undefined : "Pick one to ask for a session in their open times."}
            />
            {teaches.length ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {teaches.map((skill) => (
                  <TeachCard
                    key={skill._id}
                    skill={skill}
                    editTo={isMe ? `/skills/${skill._id}/edit` : undefined}
                    onBook={isMe ? undefined : (s) => setBooking({ skill: s })}
                  />
                ))}
              </ul>
            ) : (
              <p className="rounded-ls-card border-2 border-dashed border-ls-line px-6 py-8 text-center text-[15px] text-ls-ink-2">
                {isMe ? "You haven't listed anything to teach yet." : `${first} hasn't listed anything to teach yet.`}
              </p>
            )}
          </section>

          <section aria-labelledby="learns-heading" className="flex flex-col gap-5">
            <SectionHeading
              id="learns-heading"
              title={isMe ? "You want to learn" : `${first} wants to learn`}
              description={!isMe && youTeach.length ? "Marked where you could teach it." : undefined}
            />
            {learns.length ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {learns.map((skill) => (
                  <LearnCard
                    key={skill._id}
                    skill={skill}
                    findTeachers={false}
                    note={!isMe && youTeach.includes(skill.skill) ? <YouTeachThis /> : null}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-[15px] text-ls-ink-2">Nothing listed yet.</p>
            )}
          </section>

          <section ref={reviewsRef} aria-labelledby="reviews-heading" className="flex scroll-mt-6 flex-col gap-5">
            <SectionHeading
              id="reviews-heading"
              title="Reviews"
              description={`From learners who had sessions with ${isMe ? "you" : first}.`}
              action={
                !isMe &&
                feedbacks &&
                (myReview ? (
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ls-ink-2">
                    <StarSolid aria-hidden="true" className="size-4 text-ls-highlight" />
                    You rated {first} {myReview.rating}/5
                  </span>
                ) : (
                  <BrandButton variant="secondary" size="sm" icon={StarIcon} onClick={() => setIsReviewing(true)}>
                    Rate {first}
                  </BrandButton>
                ))
              }
            />
            <div className="rounded-ls-panel border border-ls-line bg-ls-card p-6 shadow-ls-card sm:p-8">
              {feedbacks === null ? (
                <div className="h-32 animate-pulse rounded-[10px] bg-ls-mist" />
              ) : (
                <ReviewsSummary
                  feedbacks={reviews}
                  limit={showAllReviews ? reviews.length : REVIEWS_SHOWN}
                  emptyText={isMe ? "No reviews yet." : `No reviews yet. Had a session with ${first}? Be the first.`}
                  footer={
                    reviews.length > REVIEWS_SHOWN && (
                      <BrandButton variant="ghost" size="sm" className="self-start" onClick={() => setShowAllReviews((v) => !v)}>
                        {showAllReviews ? "Show fewer" : `Show all ${reviews.length} reviews`}
                      </BrandButton>
                    )
                  }
                />
              )}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          {!isMe && <SwapFit name={person.name} youTeach={youTeach} theyTeach={theyTeach} />}
          <Contact person={person} phone={phone} />
        </aside>
      </div>

      {!isMe && (
        <>
          <BookingDialog
            isOpen={booking !== null}
            onClose={() => setBooking(null)}
            teacherId={person._id}
            teacherName={first}
            skill={booking?.skill}
            skills={teaches}
          />
          <WriteReviewDialog
            teacher={isReviewing ? { id: person._id, name: person.name } : null}
            onClose={() => setIsReviewing(false)}
            onPosted={() => loadReviews()}
          />
        </>
      )}
    </AppPage>
  );
}
