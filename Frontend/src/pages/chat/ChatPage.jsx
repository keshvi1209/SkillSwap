import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { getSocket } from "../../components/socket/socketService";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";
import api from "../../services/api";
import { displayName } from "../../lib/format";
import Conversations from "./Conversations";
import Thread from "./Thread";
import { useSwapContext } from "./useSwapContext";

/**
 * Messages: conversations on the left, the open one on the right. On phones
 * the two are separate screens. `?with=email&name=…` opens a conversation,
 * even with someone you haven't messaged yet.
 */
export default function ChatPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const activeEmail = params.get("with");
  const [now] = useState(() => new Date());
  const [conversations, setConversations] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const swapWith = useSwapContext(user.id);

  // Someone opened from a profile may not have a conversation yet; show them anyway.
  const active = useMemo(() => {
    if (!activeEmail) return null;
    return (
      conversations.find((c) => c.email === activeEmail) ?? {
        email: activeEmail,
        name: params.get("name") ? displayName(params.get("name")) : activeEmail,
      }
    );
  }, [activeEmail, conversations, params]);

  useEffect(() => {
    api
      .get("/chat/conversations")
      .then((res) =>
        setConversations((Array.isArray(res.data) ? res.data : []).map((c) => ({ ...c, name: displayName(c.name) }))),
      )
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, []);

  useEffect(() => {
    setDraft("");
    if (!activeEmail) {
      setMessages([]);
      return;
    }
    setIsLoadingThread(true);
    api
      .get(`/chat/messages/${encodeURIComponent(activeEmail)}`)
      .then((res) => setMessages(Array.isArray(res.data) ? res.data : []))
      .catch(() => setMessages([]))
      .finally(() => setIsLoadingThread(false));
  }, [activeEmail]);

  const bumpConversation = useCallback((email, name, text) => {
    setConversations((prev) => {
      const existing = prev.find((c) => c.email === email);
      const updated = { ...(existing ?? { email, name: displayName(name) }), lastMessage: text, lastMessageTime: new Date().toISOString() };
      return [updated, ...prev.filter((c) => c.email !== email)];
    });
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    const onMessage = (data) => {
      if (data.fromEmail === activeEmail) {
        setMessages((prev) => [
          ...prev,
          { senderEmail: data.fromEmail, content: data.message, createdAt: new Date().toISOString() },
        ]);
      }
      bumpConversation(data.fromEmail, data.fromName, data.message);
    };
    socket.on("receive_message", onMessage);
    return () => socket.off("receive_message", onMessage);
  }, [activeEmail, bumpConversation]);

  const open = (conversation) =>
    setParams({ with: conversation.email, ...(conversation.name ? { name: conversation.name } : {}) });

  const send = (value) => {
    const text = value.trim();
    if (!text || !active) return;
    getSocket()?.emit("send_message", {
      fromName: user.name,
      fromEmail: user.email,
      toEmail: active.email,
      message: text,
    });
    setMessages((prev) => [...prev, { senderEmail: user.email, content: text, createdAt: new Date().toISOString() }]);
    bumpConversation(active.email, active.name, text);
    setDraft("");
  };

  return (
    // Exactly one screen tall (less the phone bar), so only the conversation list and the message log scroll.
    <div className="flex h-[calc(100dvh-3.5rem)] md:h-[calc(100dvh-4rem)]">
      <aside
        aria-label="Conversations"
        className={cn(
          "min-h-0 w-full shrink-0 border-ls-line md:w-[320px] md:border-e lg:w-[360px]",
          active ? "hidden md:block" : "block",
        )}
      >
        <Conversations
          conversations={conversations}
          activeEmail={activeEmail}
          query={query}
          onQuery={setQuery}
          onOpen={open}
          isLoaded={isLoaded}
          now={now}
        />
      </aside>

      <section
        aria-label={active ? `Conversation with ${active.name}` : "Conversation"}
        className={cn("min-h-0 min-w-0 flex-1 bg-ls-bg", active ? "block" : "hidden md:block")}
      >
        {active ? (
          <Thread
            person={active}
            context={swapWith(active.email)}
            messages={messages}
            myEmail={user.email}
            isLoading={isLoadingThread}
            draft={draft}
            onDraft={setDraft}
            onSend={send}
            onBack={() => setParams({})}
            now={now}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-ls-sage text-ls-primary">
              <ChatBubbleLeftRightIcon aria-hidden="true" className="size-8" />
            </span>
            <p className="mt-5 font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-ink">Pick a conversation</p>
            <p className="mt-1.5 max-w-sm text-[15px] leading-relaxed text-ls-ink-2">
              Choose someone on the left. To start a new one, open a person&apos;s profile and press Message.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
