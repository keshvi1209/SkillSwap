import { useEffect, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, PageIntro } from "../../components/brand/AppPage";
import { useAuth } from "../../context/AuthContext";
import { REQUESTS_CHANGED } from "../../lib/navigation";
import { errorMessage, useNotify } from "../../lib/notify";
import api from "../../services/api";
import AddHours from "../availability/AddHours";
import DayList from "../availability/DayList";
import WeekPainter from "../availability/WeekPainter";
import { addRange, clock, flatten, group, keyOf, removeSlot, totals } from "../availability/availabilityData";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// "India Standard Time" rather than "Asia/Calcutta".
const TIME_ZONE = new Intl.DateTimeFormat(undefined, { timeZoneName: "long" })
  .formatToParts(new Date())
  .find((part) => part.type === "timeZoneName")?.value;

const dayList = (days) => (days.length === 7 ? "every day" : days.length === 1 ? days[0] : `${days.length} days`);

function Intro({ isLoading, slots }) {
  if (isLoading) {
    return <span className="inline-block h-[1em] w-80 max-w-full animate-pulse rounded bg-ls-mist align-middle" />;
  }
  const { hours, days } = totals(slots);
  if (slots.length === 0) {
    return "You have no open times yet, so learners can't ask you for a session. Add the hours you're usually free; they repeat every week.";
  }
  return `${plural(hours, "hour", "hours")} a week across ${plural(days, "day", "days")}. Learners pick from these when they ask for a session, and you approve every request.`;
}

/**
 * Availability: the hours you're open each week, painted onto the week (drag
 * down a day) or added with the form. Nothing is saved until you press Save;
 * a bar at the bottom says when there are changes.
 */
export default function AvailabilityPage() {
  const { user } = useAuth();
  const notify = useNotify();
  const [slots, setSlots] = useState([]);
  const [saved, setSaved] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/getavailability/${user.id}`)
      .then(({ data }) => {
        if (cancelled) return;
        const list = flatten(data?.data?.availability);
        setSlots(list);
        setSaved(list);
      })
      // A 404 just means nothing has been set yet.
      .catch((error) => !cancelled && error.response?.status !== 404 && setLoadError("We couldn't load your open times."))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const isDirty = keyOf(slots) !== keyOf(saved);

  // Warn before a reload or closing the tab loses unsaved hours.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const add = (days, start, end) => {
    setSlots((prev) => addRange(prev, days, start, end));
    setAnnouncement(`Added ${clock(start)} to ${clock(end)} on ${dayList(days)}. Not saved yet.`);
  };
  const remove = (slot) => {
    setSlots((prev) => removeSlot(prev, slot));
    setAnnouncement(`Removed ${slot.day} ${clock(slot.start)} to ${clock(slot.end)}. Not saved yet.`);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      // saveavailability upserts, so it covers first-time setup and edits alike.
      const { data } = await api.post("/saveavailability", { user: user.id, availability: group(slots) });
      const list = data?.data?.availability ? flatten(data.data.availability) : slots;
      setSlots(list);
      setSaved(list);
      notify.success("Open times saved");
      // The side panel's setup checklist counts open times.
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't save your open times."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppPage>
      <PageIntro eyebrow="You" title="Availability">
        <Intro isLoading={isLoading} slots={slots} />
      </PageIntro>

      {loadError && <Banner status="error" title={loadError} />}

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[520px] animate-pulse rounded-ls-panel bg-ls-mist" />
          <div className="h-[520px] animate-pulse rounded-ls-panel bg-ls-mist" />
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
          <section aria-labelledby="week-heading" className="order-2 flex min-w-0 flex-col gap-3 lg:order-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="week-heading" className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">
                Your week
              </h2>
              <p className="text-[14px] text-ls-ink-2">
                <span className="hidden md:inline">Drag down a day to add hours. </span>
                Times repeat every week{TIME_ZONE ? `, in ${TIME_ZONE}` : ""}.
              </p>
            </div>
            <div className="hidden md:block">
              <WeekPainter slots={slots} onAdd={add} onRemove={remove} />
            </div>
            <div className="md:hidden">
              <DayList slots={slots} onRemove={remove} />
            </div>
          </section>

          <div className="order-1 lg:sticky lg:top-24 lg:order-2">
            <AddHours onAdd={add} />
          </div>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {isDirty && (
        <div className="sticky bottom-4 z-20 -mt-6 flex flex-wrap items-center justify-between gap-3 rounded-ls-panel bg-ls-deep px-5 py-3.5 text-ls-on-deep shadow-ls-float sm:px-6">
          <p className="text-[15px] font-semibold text-ls-on-deep">
            Unsaved changes
            <span className="ms-2 font-normal text-ls-on-deep-2">
              {plural(totals(slots).hours, "hour", "hours")} a week once saved
            </span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSlots(saved);
                setAnnouncement("Changes discarded.");
              }}
              className="h-10 rounded-ls-control px-4 text-[14.5px] font-semibold text-ls-on-deep hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-ls-on-deep"
            >
              Discard
            </button>
            <BrandButton
              onClick={save}
              isLoading={isSaving}
              disabled={isSaving}
              variant="onDeep"
            >
              Save open times
            </BrandButton>
          </div>
        </div>
      )}
    </AppPage>
  );
}
