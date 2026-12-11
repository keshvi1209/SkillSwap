import { Fragment, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowUpIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  InboxIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";
import { ArrowLink, Initials } from "../../components/brand/AppPage";
import { cn } from "../../lib/cn";
import { dayLabel, formatDay, formatTime, isSameDay } from "../../lib/time";

// Messages closer together than this, from the same person, sit in one group.
const GROUP_GAP_MS = 5 * 60_000;

const STARTERS = [
  "Hi! I'd love to swap skills with you.",
  "Are you free for a session this week?",
  "Thanks for accepting my request!",
];

/** Splits a thread into days, and each day into runs of messages from one person. */
function groupMessages(messages, myEmail) {
  const days = [];
  for (const message of messages) {
    const at = message.createdAt ? new Date(message.createdAt) : new Date();
    const mine = message.senderEmail === myEmail;
    let day = days.at(-1);
    if (!day || !isSameDay(day.date, at)) {
      day = { date: at, groups: [] };
      days.push(day);
    }
    const group = day.groups.at(-1);
    if (group && group.mine === mine && at - group.last < GROUP_GAP_MS) {
      group.items.push(message);
      group.last = at;
    } else {
      day.groups.push({ mine, items: [message], last: at });
    }
  }
  return days;
}

/** One line under the header about what you two are swapping, with the next step. */
function SwapStrip({ context, name, now }) {
  const first = name.split(" ")[0];
  const session = context?.nextSession;
  const request = context?.pendingRequest;
  if (!session && !request) return null;

  if (session) {
    const live = now >= new Date(session.start.getTime() - 15 * 60_000) && now < session.end;
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ls-line bg-ls-sage px-5 py-2.5 text-[14px] sm:px-6">
        <CalendarDaysIcon aria-hidden="true" className="size-[18px] shrink-0 text-ls-primary" />
        <span className="min-w-0 flex-1 text-ls-ink">
          <span className="font-semibold">Next session:</span> {session.skill}
          {session.teaching ? ` with ${first}` : ` from ${first}`} · {formatDay(session.start)}, {formatTime(session.start)}
        </span>
        {live && session.meetLink ? (
          <a
            href={session.meetLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-ls-highlight px-3 py-1 text-[13.5px] font-semibold text-ls-on-highlight"
          >
            <VideoCameraIcon aria-hidden="true" className="size-4" />
            Join now<span className="sr-only"> on Google Meet (opens in a new tab)</span>
          </a>
        ) : (
          <ArrowLink to="/sessions" className="text-[14px]">
            Sessions
          </ArrowLink>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ls-line bg-ls-sage px-5 py-2.5 text-[14px] sm:px-6">
      <InboxIcon aria-hidden="true" className="size-[18px] shrink-0 text-ls-primary" />
      <span className="min-w-0 flex-1 text-ls-ink">
        {request.received ? (
          <>
            <span className="font-semibold">{first} asked to learn {request.skill}</span> and is waiting on your answer.
          </>
        ) : (
          <>
            Your request to learn <span className="font-semibold">{request.skill}</span> is waiting on {first}.
          </>
        )}
      </span>
      <ArrowLink to={`/requests/${request.id}`}>{request.received ? "Review" : "View"}</ArrowLink>
    </div>
  );
}

/** A text box that grows with its text; Enter sends, Shift+Enter starts a new line. */
function Composer({ name, value, onChange, onSend, inputRef }) {
  const canSend = value.trim().length > 0;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend(value);
      }}
      className="border-t border-ls-line bg-ls-bg px-4 py-3 sm:px-6 sm:py-4"
    >
      <div className="flex items-end gap-2 rounded-[14px] border border-ls-line bg-ls-card p-1.5 ps-4 transition-colors focus-within:border-ls-primary">
        <label htmlFor="message-draft" className="sr-only">
          Message {name}
        </label>
        <textarea
          ref={inputRef}
          id="message-draft"
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              onSend(value);
            }
          }}
          placeholder={`Message ${name.split(" ")[0]}`}
          aria-describedby="message-hint"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-ls-ink outline-none [field-sizing:content] placeholder:text-ls-ink-2"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-ls-primary text-ls-on-primary transition-[background-color,opacity] hover:bg-ls-primary-hover disabled:opacity-40"
        >
          <ArrowUpIcon aria-hidden="true" className="size-5" strokeWidth={2.25} />
        </button>
      </div>
      <p id="message-hint" className="mt-1.5 hidden ps-1 text-[12px] text-ls-ink-2 sm:block">
        Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}

/**
 * An open conversation: who it's with (and a profile link when we know them),
 * what you're swapping, the messages by day, and the composer.
 */
export default function Thread({ person, context, messages, myEmail, isLoading, draft, onDraft, onSend, onBack, now }) {
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const days = groupMessages(messages, myEmail);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, person.email]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-ls-line px-3 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="flex size-10 items-center justify-center rounded-full text-ls-ink-2 hover:bg-ls-mist hover:text-ls-ink md:hidden"
        >
          <ArrowLeftIcon aria-hidden="true" className="size-5" />
          <span className="sr-only">Back to conversations</span>
        </button>
        <Initials name={person.name} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-[19px] font-semibold leading-tight tracking-[-0.015em] text-ls-ink">
            {person.name}
          </h2>
          <p className="truncate text-[13px] text-ls-ink-2">{person.email}</p>
        </div>
        {context?.id && (
          <Link
            to={`/users/${context.id}`}
            className="hidden h-9 shrink-0 items-center rounded-ls-control border border-ls-line px-3.5 text-[14px] font-semibold text-ls-ink transition-colors hover:border-ls-ink-2/50 sm:inline-flex"
          >
            View profile
          </Link>
        )}
      </header>

      <SwapStrip context={context} name={person.name} now={now} />

      <div
        ref={logRef}
        role="log"
        aria-label={`Messages with ${person.name}`}
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {isLoading ? (
          <p role="status" className="py-10 text-center text-[14px] text-ls-ink-2">
            Loading messages…
          </p>
        ) : messages.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-ls-sage text-ls-primary">
              <ChatBubbleLeftRightIcon aria-hidden="true" className="size-7" />
            </span>
            <p className="mt-4 font-display text-[20px] font-semibold tracking-[-0.015em] text-ls-ink">
              Say hello to {person.name.split(" ")[0]}
            </p>
            <p className="mt-1 text-[15px] text-ls-ink-2">Introduce yourself, or ask about a session.</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {STARTERS.map((text) => (
                <li key={text}>
                  <button
                    type="button"
                    onClick={() => {
                      onDraft(text);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-ls-line bg-ls-card px-3.5 py-2 text-[14px] text-ls-ink transition-colors hover:border-ls-primary/50 hover:bg-ls-sage"
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="mx-auto flex max-w-3xl flex-col gap-6">
            {days.map((day) => (
              <li key={day.date.toDateString()}>
                <h3 className="mb-4 flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2 before:h-px before:flex-1 before:bg-ls-line after:h-px after:flex-1 after:bg-ls-line">
                  {dayLabel(day.date, now)}
                </h3>
                <ol className="flex flex-col gap-4">
                  {day.groups.map((group, g) => (
                    <li key={g} className={cn("flex flex-col gap-1", group.mine ? "items-end" : "items-start")}>
                      <span className="sr-only">{group.mine ? "You" : person.name}:</span>
                      {group.items.map((message, i) => {
                        const isLast = i === group.items.length - 1;
                        return (
                          <Fragment key={message._id ?? `${g}-${i}`}>
                            <p
                              className={cn(
                                "max-w-[min(34rem,85%)] whitespace-pre-wrap break-words px-4 py-2.5 text-[15px] leading-relaxed",
                                group.mine
                                  ? "rounded-[18px] bg-ls-primary text-ls-on-primary"
                                  : "rounded-[18px] border border-ls-line bg-ls-card text-ls-ink",
                                // The corner nearest the sender squares off on the last bubble of a run.
                                isLast && (group.mine ? "rounded-ee-[6px]" : "rounded-es-[6px]"),
                              )}
                            >
                              {message.content}
                            </p>
                            {isLast && message.createdAt && (
                              <span className="px-1 text-[12px] tabular-nums text-ls-ink-2">
                                {formatTime(message.createdAt)}
                              </span>
                            )}
                          </Fragment>
                        );
                      })}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Composer name={person.name} value={draft} onChange={onDraft} onSend={onSend} inputRef={inputRef} />
    </div>
  );
}
