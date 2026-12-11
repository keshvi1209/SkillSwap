import { useEffect, useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import BrandButton from "../../components/brand/BrandButton";
import TextField from "../../components/brand/TextField";
import { AppPage, ArrowLink, PageIntro } from "../../components/brand/AppPage";
import ReviewsSummary from "../../components/reviews/ReviewsSummary";
import { useAuth } from "../../context/AuthContext";
import { displayName } from "../../lib/format";
import { errorMessage, useNotify } from "../../lib/notify";
import api from "../../services/api";
import ProfileHero from "./ProfileHero";
import ProfileStrength from "./ProfileStrength";

const FIELDS = ["contact", "city", "state", "address"];
const LABELS = { contact: "phone number", city: "city", state: "state", address: "address" };
const empty = { contact: "", city: "", state: "", address: "" };
const pick = (data = {}) => Object.fromEntries(FIELDS.map((f) => [f, String(data[f] ?? "").trim()]));
const PHONE = /^[+()\d\s-]{6,20}$/;

/** Who can see a field: on your public profile, or kept with your account. */
function Visibility({ isPublic }) {
  const Icon = isPublic ? EyeIcon : EyeSlashIcon;
  return (
    <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-ls-ink-2">
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {isPublic ? "On your profile" : "Not on your profile"}
    </span>
  );
}

const focusField = (id) => (event) => {
  event.preventDefault();
  const field = document.getElementById(id);
  field?.scrollIntoView({ block: "center", behavior: "smooth" });
  field?.focus({ preventScroll: true });
};

/**
 * Your profile: how you appear to other members (the panel at the top), the
 * details behind it with who can see each one, what's left to fill in, and
 * what learners have said about you.
 */
export default function ProfilePage() {
  const { user } = useAuth();
  const notify = useNotify();
  const name = displayName(user.name);
  const [account, setAccount] = useState(null); // { picture, createdAt }
  const [details, setDetails] = useState(null);
  const [saved, setSaved] = useState(empty);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/getupdateddetails/${user.id}`)
      .then(({ data }) => {
        if (cancelled) return;
        const next = pick(data);
        setDetails(next);
        setSaved(next);
        setAccount({ picture: data?.picture || null, createdAt: data?.createdAt || null });
      })
      .catch(() => {
        if (cancelled) return;
        setDetails(empty);
        setAccount({});
      });

    api
      .get(`/feedback/${user.id}`)
      .then(({ data }) => !cancelled && data?.success && setFeedbacks(data.feedbacks ?? []))
      .catch(() => {});

    Promise.allSettled([
      api.get("/getcanteachskills"),
      api.get("/gettolearnskills"),
      api.get(`/getavailability/${user.id}`),
    ]).then(([teach, learn, open]) => {
      if (cancelled) return;
      setCounts({
        teach: teach.status === "fulfilled" ? teach.value.data?.canTeach?.length ?? 0 : 0,
        learn: learn.status === "fulfilled" ? learn.value.data?.toLearn?.length ?? 0 : 0,
        open: open.status === "fulfilled" && (open.value.data?.data?.availability ?? []).some((d) => d.slots?.length),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const set = (field) => (event) => {
    const value = event.target.value;
    setDetails((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setNotice("");
  };

  const isDirty = details !== null && FIELDS.some((f) => details[f].trim() !== saved[f]);

  const save = async (event) => {
    event.preventDefault();
    const next = pick(details);
    if (next.contact && !PHONE.test(next.contact)) {
      setErrors({ contact: "Use digits, spaces, +, - and brackets only." });
      document.getElementById("profile-phone")?.focus();
      return;
    }
    setIsSaving(true);
    try {
      const { data } = await api.put("/updatedetails", next); // the server takes the account from the sign-in token
      // Show what the server actually kept.
      const stored = data ? pick(data) : next;
      setDetails(stored);
      setSaved(stored);
      const kept = FIELDS.filter((f) => next[f] === "" && stored[f] !== "");
      if (kept.length) {
        setNotice(
          `Your ${kept.map((f) => LABELS[f]).join(" and ")} couldn't be removed, so the previous value is still saved.`,
        );
      }
      notify.success("Profile saved");
      window.dispatchEvent(new Event("skillswap:requests-changed"));
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't save your profile."));
    } finally {
      setIsSaving(false);
    }
  };

  const place = [saved.city, saved.state].filter(Boolean).join(", ");
  const rating = feedbacks.length
    ? (feedbacks.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / feedbacks.length).toFixed(1)
    : "New";
  const memberSince = account?.createdAt
    ? new Date(account.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : null;

  const steps = [
    { label: "Add your city", done: Boolean(saved.city), to: "#profile-city", onClick: focusField("profile-city") },
    { label: "Add a phone number", done: Boolean(saved.contact), to: "#profile-phone", onClick: focusField("profile-phone") },
    { label: "List a skill you teach", done: (counts?.teach ?? 0) > 0, to: "/app?add=teach" },
    { label: "Add something to learn", done: (counts?.learn ?? 0) > 0, to: "/app?add=learn" },
    { label: "Set your open times", done: Boolean(counts?.open), to: "/availability" },
  ];

  return (
    <AppPage>
      <PageIntro
        eyebrow="You"
        title="Profile"
        actions={
          <BrandButton to={`/users/${user.id}`} variant="secondary" size="sm" icon={EyeIcon}>
            See it as others do
          </BrandButton>
        }
      >
        How other members see you, and the details behind it.
      </PageIntro>

      <ProfileHero
        name={name}
        picture={account?.picture}
        place={place}
        memberSince={memberSince}
        stats={[
          { label: "Rating", value: rating },
          { label: "Reviews", value: feedbacks.length },
          { label: "Teaches", value: counts ? counts.teach : "–" },
          { label: "Learning", value: counts ? counts.learn : "–" },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-10">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="details-heading" className="rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card">
            <form onSubmit={save} noValidate>
              <div className="p-6 sm:p-8">
                <h2 id="details-heading" className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">
                  Your details
                </h2>
                <p className="mt-1 text-[15px] text-ls-ink-2">
                  Each field says whether it shows on your public profile.
                </p>

                {details ? (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <TextField label="Name" value={name} readOnly badge={<Visibility isPublic />} hint="From your account." />
                    <TextField
                      label="Email"
                      type="email"
                      value={user.email}
                      readOnly
                      badge={<Visibility isPublic />}
                      hint="You sign in with this. Members can see it."
                    />
                    <TextField
                      id="profile-phone"
                      label="Phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      maxLength={20}
                      value={details.contact}
                      onChange={set("contact")}
                      error={errors.contact}
                      badge={<Visibility isPublic />}
                      hint="Optional. Members can call or text you."
                    />
                    <div className="hidden sm:block" />
                    <TextField
                      id="profile-city"
                      label="City"
                      autoComplete="address-level2"
                      placeholder="Bengaluru"
                      maxLength={60}
                      value={details.city}
                      onChange={set("city")}
                      badge={<Visibility isPublic />}
                      hint="Helps people nearby find you for in-person sessions."
                    />
                    <TextField
                      label="State"
                      autoComplete="address-level1"
                      placeholder="Karnataka"
                      maxLength={60}
                      value={details.state}
                      onChange={set("state")}
                      badge={<Visibility isPublic />}
                    />
                    <TextField
                      label="Address"
                      autoComplete="street-address"
                      placeholder="Street, area"
                      maxLength={160}
                      value={details.address}
                      onChange={set("address")}
                      badge={<Visibility isPublic={false} />}
                      className="sm:col-span-2"
                    />
                  </div>
                ) : (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-[74px] animate-pulse rounded-[10px] bg-ls-mist" />
                    ))}
                  </div>
                )}
                {notice && (
                  <p role="status" className="mt-5 rounded-[10px] bg-ls-highlight px-4 py-3 text-[14px] text-ls-on-highlight">
                    {notice}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ls-line p-4">
                {isDirty && <span className="me-auto ps-2 text-[14px] text-ls-ink-2">Unsaved changes</span>}
                {isDirty && (
                  <BrandButton
                    variant="ghost"
                    onClick={() => {
                      setDetails(saved);
                      setErrors({});
                    }}
                  >
                    Discard
                  </BrandButton>
                )}
                <BrandButton type="submit" isLoading={isSaving} disabled={!isDirty || isSaving}>
                  Save details
                </BrandButton>
              </div>
            </form>
          </section>

          <section aria-labelledby="reviews-heading" className="rounded-ls-panel border border-ls-line bg-ls-card p-6 shadow-ls-card sm:p-8">
            <h2 id="reviews-heading" className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">
              Reviews about you
            </h2>
            <p className="mb-6 mt-1 text-[15px] text-ls-ink-2">Left by learners after their sessions with you.</p>
            <ReviewsSummary
              feedbacks={feedbacks}
              emptyText="No reviews yet. They appear here after learners rate a session with you."
              footer={
                feedbacks.length > 3 && (
                  <ArrowLink to={`/users/${user.id}?tab=reviews`}>All {feedbacks.length} reviews</ArrowLink>
                )
              }
            />
          </section>
        </div>

        {/* On phones the checklist comes first: it's the most actionable part. */}
        <div className="-order-1 lg:sticky lg:top-24 lg:order-none">
          <ProfileStrength steps={steps} isLoading={!counts || !details} />
        </div>
      </div>
    </AppPage>
  );
}
