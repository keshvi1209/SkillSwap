import { useState } from "react";
import { MapPinIcon } from "@heroicons/react/24/outline";

function Avatar({ name, picture }) {
  const [failed, setFailed] = useState(false);
  const letters = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-mint font-display text-[34px] font-semibold text-brand-deep ring-4 ring-white/10 sm:size-28">
      {picture && !failed ? (
        <img src={picture} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{letters}</span>
      )}
    </span>
  );
}

/**
 * Who someone is, on the deep evergreen panel: photo or initials, name, place
 * and how long they've been here, then four numbers. `actions` (buttons for the
 * deep surface) go under the name; `label` names the region.
 */
export default function ProfileHero({ name, picture, place, memberSince, stats, actions, label = "Your profile at a glance" }) {
  return (
    <section
      aria-label={label}
      className="relative overflow-hidden rounded-ls-panel bg-ls-deep p-6 text-ls-on-deep shadow-ls-panel sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-28 -top-32 size-96 rounded-full bg-[radial-gradient(closest-side,rgb(95_204_168/0.24),transparent)]"
      />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={name} picture={picture} />
          <div className="min-w-0">
            <p className="break-words font-display text-[clamp(1.875rem,1.6vw+1.25rem,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ls-on-deep">
              {name}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-ls-on-deep-2">
              {place ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon aria-hidden="true" className="size-4" strokeWidth={2} />
                  {place}
                </span>
              ) : (
                <span>No city added</span>
              )}
              {memberSince && <span>Member since {memberSince}</span>}
            </p>
            {actions && <div className="mt-5 flex flex-wrap gap-2.5">{actions}</div>}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 lg:shrink-0">
          {stats.map(({ label, value }) => (
            <div key={label} className="min-w-[5.5rem]">
              <dt className="text-[13px] text-ls-on-deep-2">{label}</dt>
              <dd className="mt-0.5 font-display text-[28px] font-semibold leading-none tracking-[-0.02em] text-ls-on-deep">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
