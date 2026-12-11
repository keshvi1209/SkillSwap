import { ChatBubbleLeftRightIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Initials } from "../../components/brand/AppPage";
import BrandButton from "../../components/brand/BrandButton";
import { cn } from "../../lib/cn";
import { shortStamp } from "../../lib/time";

/**
 * The left rail: a title, a name filter and every conversation, newest first.
 * The open one is tinted sage with an evergreen marker.
 */
export default function Conversations({ conversations, activeEmail, query, onQuery, onOpen, isLoaded, now }) {
  const term = query.trim().toLowerCase();
  const visible = conversations.filter((c) => c.name?.toLowerCase().includes(term));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-4 px-5 pb-4 pt-6 sm:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em] text-ls-ink">Messages</h1>
          {conversations.length > 0 && (
            <span className="text-[13.5px] tabular-nums text-ls-ink-2">{conversations.length}</span>
          )}
        </div>
        {conversations.length > 0 && (
          <div className="relative">
            <label htmlFor="conversation-filter" className="sr-only">
              Find a conversation by name
            </label>
            <MagnifyingGlassIcon
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-[18px] -translate-y-1/2 text-ls-ink-2"
            />
            <input
              id="conversation-filter"
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Find by name"
              className="h-10 w-full rounded-ls-control border border-ls-line bg-ls-card pe-3 ps-10 text-[14.5px] text-ls-ink outline-none transition-colors placeholder:text-ls-ink-2 focus:border-ls-primary"
            />
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {!isLoaded ? (
          <div aria-hidden="true" className="flex flex-col gap-1 px-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[68px] animate-pulse rounded-[10px] bg-ls-mist" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="mx-2 mt-2 flex flex-col items-start gap-3 rounded-ls-card border border-dashed border-ls-line p-5">
            <ChatBubbleLeftRightIcon aria-hidden="true" className="size-6 text-ls-ink-2" />
            <p className="text-[15px] font-semibold text-ls-ink">No conversations yet</p>
            <p className="text-[14px] leading-relaxed text-ls-ink-2">
              Say hello from someone&apos;s profile or card in Discover, and the conversation starts here.
            </p>
            <BrandButton to="/" variant="secondary" size="sm">
              Find people
            </BrandButton>
          </div>
        ) : visible.length === 0 ? (
          <p className="px-3 py-8 text-center text-[14px] text-ls-ink-2">No one called “{query.trim()}”</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {visible.map((conversation) => {
              const isActive = conversation.email === activeEmail;
              return (
                <li key={conversation.email}>
                  <button
                    type="button"
                    onClick={() => onOpen(conversation)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-start transition-colors",
                      isActive ? "bg-ls-sage" : "hover:bg-ls-mist",
                    )}
                  >
                    {isActive && (
                      <span aria-hidden="true" className="absolute -start-3 top-3 bottom-3 w-[3px] rounded-e-full bg-ls-primary" />
                    )}
                    <Initials name={conversation.name} tone={isActive ? "card" : "sage"} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[15px] font-semibold text-ls-ink">{conversation.name}</span>
                        {conversation.lastMessageTime && (
                          <span className="shrink-0 text-[12.5px] tabular-nums text-ls-ink-2">
                            {shortStamp(conversation.lastMessageTime, now)}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[13.5px] text-ls-ink-2">
                        {conversation.lastMessage || "No messages yet"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
