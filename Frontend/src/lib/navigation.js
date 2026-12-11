/** Link to a conversation; the chat page opens it even if no messages exist yet. */
export const chatPath = (email, name) =>
  `/chat?with=${encodeURIComponent(email)}${name ? `&name=${encodeURIComponent(name)}` : ""}`;

/** Fire after accepting/declining/sending a request so the nav badge refreshes. */
export const REQUESTS_CHANGED = "skillswap:requests-changed";
