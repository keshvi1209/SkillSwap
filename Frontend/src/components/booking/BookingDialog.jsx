import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { ArrowPathIcon, CheckIcon } from "@heroicons/react/24/outline";
import BrandButton from "../brand/BrandButton";
import BrandDialog from "../brand/BrandDialog";
import DateLeaf from "../brand/DateLeaf";
import { REQUESTS_CHANGED } from "../../lib/navigation";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import { errorMessage, useNotify } from "../../lib/notify";
import { minutesOf } from "../../lib/time";
import api from "../../services/api";

const DAYS_AHEAD = 7;

/** The next seven days with the teacher's weekly slots laid onto real dates; past times today are dropped. */
function buildWeek(availability) {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return Array.from({ length: DAYS_AHEAD }, (_, offset) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(now.getDate() + offset);
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const dayEntry = availability.find((entry) => entry.day === dayName);

    const slots = (dayEntry?.slots ?? [])
      .filter((slot) => !slot.booked)
      .filter((slot) => offset > 0 || minutesOf(slot.startTime24) > nowMinutes)
      .sort((a, b) => minutesOf(a.startTime24) - minutesOf(b.startTime24))
      .map((slot) => ({
        key: `${date.toDateString()}-${slot._id}`,
        day: dayName,
        date: date.toISOString(),
        startTime: slot.startTime,
        endTime: slot.endTime,
        startTime24: slot.startTime24,
        endTime24: slot.endTime24,
        slotId: slot._id,
      }));

    return { dayName, date, offset, slots };
  });
}

const dayHeading = (date, offset) =>
  offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : date.toLocaleDateString(undefined, { weekday: "long" });

/** A time you can pick: outlined, or filled with a tick once chosen. */
function TimeChip({ isOn, onToggle, children, srLabel }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={onToggle}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold tabular-nums transition-colors",
        isOn ? "bg-ls-primary text-ls-on-primary" : "border border-ls-line text-ls-ink hover:border-ls-primary hover:bg-ls-sage/50",
      )}
    >
      {isOn && <CheckIcon aria-hidden="true" className="-ms-1 size-4" strokeWidth={2.5} />}
      {children}
      {srLabel && <span className="sr-only">{srLabel}</span>}
    </button>
  );
}

function BookingForm({ teacherId, teacherName, skills, initialSkill, onClose }) {
  const { user } = useAuth();
  const notify = useNotify();
  const noteId = useId();
  const [skill, setSkill] = useState(initialSkill ?? skills[0] ?? null);
  const [week, setWeek] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | empty | error
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await api.get(`/getavailability/${teacherId}`);
      const next = buildWeek(res.data?.data?.availability ?? []);
      setWeek(next);
      setStatus(next.some((d) => d.slots.length) ? "ready" : "empty");
    } catch (error) {
      setStatus(error.response?.status === 404 ? "empty" : "error");
    }
  }, [teacherId]);

  useEffect(() => {
    load();
  }, [load]);

  // Times offered on two or more days can be booked as a series in one tap.
  const recurring = useMemo(() => {
    const byTime = new Map();
    week.forEach(({ slots }) =>
      slots.forEach((slot) => {
        const key = `${slot.startTime24}-${slot.endTime24}`;
        byTime.set(key, [...(byTime.get(key) ?? []), slot]);
      }),
    );
    return [...byTime.entries()]
      .filter(([, slots]) => slots.length >= 2)
      .map(([key, slots]) => ({ key, slots, label: `${slots[0].startTime} – ${slots[0].endTime}` }));
  }, [week]);

  const isSelected = (key) => selected.some((s) => s.key === key);
  const toggleSlot = (slot) =>
    setSelected((prev) => (isSelected(slot.key) ? prev.filter((s) => s.key !== slot.key) : [...prev, slot]));
  const toggleSeries = (slots) => {
    const allOn = slots.every((s) => isSelected(s.key));
    setSelected((prev) => {
      const rest = prev.filter((s) => !slots.some((x) => x.key === s.key));
      return allOn ? rest : [...rest, ...slots];
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (selected.length === 0) return;
    setIsSubmitting(true);
    try {
      await api.post("/bookings", {
        studentId: user.id,
        userName: user.name,
        userEmail: user.email,
        teacherId,
        skillName: skill?.skill || "Session",
        message: message.trim(),
        // eslint-disable-next-line no-unused-vars -- drop the UI-only key
        selectedSlots: selected.map(({ key, ...slot }) => slot),
        timestamp: new Date().toISOString(),
      });
      notify.success(
        selected.length > 1
          ? `Asked ${teacherName} for ${selected.length} sessions`
          : `Asked ${teacherName} for a session`,
      );
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
      onClose();
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't send your request. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const count = selected.length;

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 border-b border-ls-line p-6 pe-14">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-primary">Ask for a session</p>
        <h2 className="mt-1.5 font-display text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ls-ink">
          {skill?.skill || "A session"} <span className="text-ls-ink-2">with {teacherName}</span>
        </h2>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ls-ink-2">
          Pick one or more times in the next week. {teacherName} confirms and sends a Google Meet link.
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        {skills.length > 1 && (
          <fieldset>
            <legend className="text-[14px] font-semibold text-ls-ink">What do you want to learn?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((s) => (
                <label
                  key={s._id}
                  className={cn(
                    "cursor-pointer rounded-full px-4 py-2 text-[14px] font-semibold transition-colors",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ls-primary",
                    skill?._id === s._id ? "bg-ls-sage text-ls-primary ring-2 ring-ls-primary" : "border border-ls-line text-ls-ink hover:bg-ls-mist",
                  )}
                >
                  <input
                    type="radio"
                    name="booking-skill"
                    checked={skill?._id === s._id}
                    onChange={() => setSkill(s)}
                    className="sr-only"
                  />
                  {s.skill}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {status === "loading" && (
          <div className="flex flex-col gap-3" aria-label="Loading open times">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-[10px] bg-ls-mist" />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-ls-line p-4">
            <p className="text-[15px] text-ls-ink">Couldn&apos;t load {teacherName}&apos;s open times.</p>
            <BrandButton variant="secondary" size="sm" icon={ArrowPathIcon} onClick={load}>
              Try again
            </BrandButton>
          </div>
        )}

        {status === "empty" && (
          <div className="rounded-[10px] border-2 border-dashed border-ls-line p-6 text-center">
            <p className="font-display text-[18px] font-semibold text-ls-ink">No open times this week</p>
            <p className="mx-auto mt-1.5 max-w-[42ch] text-[14.5px] text-ls-ink-2">
              {teacherName} hasn&apos;t shared any hours for the coming days. Send them a message to find a time.
            </p>
          </div>
        )}

        {status === "ready" && (
          <>
            {recurring.length > 0 && (
              <section aria-labelledby="series-heading" className="rounded-[12px] bg-ls-mist p-4">
                <h3 id="series-heading" className="text-[14px] font-semibold text-ls-ink">
                  Same time on every day it&apos;s offered
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {recurring.map(({ key, slots, label }) => (
                    <TimeChip
                      key={key}
                      isOn={slots.every((s) => isSelected(s.key))}
                      onToggle={() => toggleSeries(slots)}
                      srLabel={`, on all ${slots.length} days`}
                    >
                      {label} <span className="font-medium opacity-75">· {slots.length} days</span>
                    </TimeChip>
                  ))}
                </div>
              </section>
            )}

            <ul className="flex flex-col divide-y divide-ls-line">
              {week
                .filter((day) => day.slots.length > 0)
                .map(({ dayName, date, offset, slots }) => (
                  <li key={date.toISOString()} className="flex items-start gap-4 py-3.5 first:pt-0">
                    <DateLeaf date={date} isActive={slots.some((s) => isSelected(s.key))} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-semibold text-ls-ink">
                        {dayHeading(date, offset)}
                        <span className="sr-only">, {date.toLocaleDateString(undefined, { month: "long", day: "numeric" })}</span>
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {slots.map((slot) => (
                          <TimeChip
                            key={slot.key}
                            isOn={isSelected(slot.key)}
                            onToggle={() => toggleSlot(slot)}
                            srLabel={` on ${dayName}`}
                          >
                            {slot.startTime} – {slot.endTime}
                          </TimeChip>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          </>
        )}

        <div>
          <label htmlFor={noteId} className="text-[14px] font-semibold text-ls-ink">
            Note for {teacherName}
            <span className="ms-1.5 font-normal text-ls-ink-2">Optional</span>
          </label>
          <textarea
            id={noteId}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            maxLength={400}
            placeholder="What would you like to focus on?"
            className="mt-2 block min-h-20 w-full resize-none rounded-[10px] border border-ls-line bg-ls-card px-3.5 py-3 text-[15px] leading-relaxed text-ls-ink placeholder:text-ls-ink-2/70 [field-sizing:content] focus:outline-2 focus:outline-offset-0 focus:outline-ls-primary"
          />
        </div>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-ls-line p-4">
        <p aria-live="polite" className="me-auto ps-2 text-[14px] text-ls-ink-2">
          {count === 0 ? "No times picked yet" : `${count} ${count === 1 ? "time" : "times"} picked`}
        </p>
        <BrandButton variant="ghost" onClick={onClose}>
          Cancel
        </BrandButton>
        <BrandButton type="submit" isLoading={isSubmitting} disabled={count === 0 || isSubmitting}>
          {count > 1 ? `Ask for ${count} sessions` : "Ask for this session"}
        </BrandButton>
      </footer>
    </form>
  );
}

/**
 * Ask a teacher for one or more sessions from their open times in the next
 * week. `skills` are what they teach; `skill` the one chosen to start with.
 * Open while `isOpen`; the form starts fresh each time.
 */
export default function BookingDialog({ isOpen, onClose, teacherId, teacherName = "the teacher", skill, skills = [] }) {
  const list = skills.length ? skills : skill ? [skill] : [];
  return (
    <BrandDialog isOpen={isOpen} onClose={onClose} title={`Ask ${teacherName} for a session`} size="lg">
      {isOpen && teacherId && (
        <BookingForm
          key={skill?._id ?? "any"}
          teacherId={teacherId}
          teacherName={teacherName}
          skills={list}
          initialSkill={skill}
          onClose={onClose}
        />
      )}
    </BrandDialog>
  );
}
