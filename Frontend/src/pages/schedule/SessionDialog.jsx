import { Link } from "react-router-dom";
import { ChatBubbleLeftRightIcon, VideoCameraIcon } from "@heroicons/react/24/outline";
import BrandButton from "../../components/brand/BrandButton";
import BrandDialog from "../../components/brand/BrandDialog";
import { Initials } from "../../components/brand/AppPage";
import { cn } from "../../lib/cn";
import { chatPath } from "../../lib/navigation";
import { formatLongDate, formatTime } from "../../lib/time";
import { isLive } from "./scheduleData";

/** A session as a ticket: what and with whom on top, the time on a perforated strip, then what you can do. */
export default function SessionDialog({ event, onClose, now }) {
  const isOver = event ? event.end < now : false;
  const live = event ? isLive(event, now) : false;

  return (
    <BrandDialog isOpen={Boolean(event)} onClose={onClose} title={event ? `${event.skill} session` : "Session"}>
      {event && (
        <>
          <div className="p-6 pe-14">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-primary">
              {event.teaching ? "You're teaching" : "You're learning"}
            </p>
            <h2 className="mt-1.5 font-display text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ls-ink">
              {event.skill}
            </h2>
            {event.other.name && (
              <div className="mt-4 flex items-center gap-3">
                <Initials name={event.other.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-ls-ink">{event.other.name}</p>
                  <p className="text-[13px] text-ls-ink-2">{event.teaching ? "Learner" : "Teacher"}</p>
                </div>
                {event.other.id && (
                  <Link
                    to={`/users/${event.other.id}`}
                    className="ms-auto text-[14px] font-semibold text-ls-primary hover:underline"
                  >
                    Profile<span className="sr-only"> of {event.other.name}</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="flex border-y-2 border-dashed border-ls-line text-[14px]">
            <span className={cn("flex-1 px-6 py-3 font-medium", live ? "bg-ls-highlight text-ls-on-highlight" : "text-ls-ink")}>
              {formatLongDate(event.start)}
              <span className={cn("block tabular-nums", live ? "text-ls-on-highlight/80" : "text-ls-ink-2")}>
                {formatTime(event.start)} – {formatTime(event.end)} · Google Meet
              </span>
            </span>
            <span className="flex items-center border-s-2 border-dashed border-ls-line px-5 font-semibold text-ls-ink-2">
              {isOver ? "Finished" : live ? "Now" : "Booked"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 p-4">
            {event.meetLink && !isOver && (
              <BrandButton
                href={event.meetLink}
                target="_blank"
                rel="noreferrer"
                variant={live ? "highlight" : "primary"}
                icon={VideoCameraIcon}
                className="flex-1"
              >
                Join Google Meet<span className="sr-only"> (opens in a new tab)</span>
              </BrandButton>
            )}
            {event.other.email && (
              <BrandButton
                to={chatPath(event.other.email, event.other.name)}
                variant="secondary"
                icon={ChatBubbleLeftRightIcon}
                className="flex-1"
              >
                Message
              </BrandButton>
            )}
          </div>
        </>
      )}
    </BrandDialog>
  );
}
