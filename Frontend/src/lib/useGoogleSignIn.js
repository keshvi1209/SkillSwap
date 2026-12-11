import { useCallback, useEffect, useRef, useState } from "react";
import api from "../services/api";

const SCOPE = "openid email profile https://www.googleapis.com/auth/calendar";

/**
 * Google sign-in through the GIS code flow (the backend exchanges the code and
 * keeps a refresh token so it can create Google Meet links later).
 *
 * Returns { start, isReady, isPending }. `onSuccess` receives the backend's
 * /auth/google response ({ token, profileIncomplete, missing }).
 */
export function useGoogleSignIn({ onSuccess, onError }) {
  const clientRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isPending, setIsPending] = useState(false);

  // Keep the latest callbacks without re-creating the Google client.
  const handlers = useRef({ onSuccess, onError });
  handlers.current = { onSuccess, onError };

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return undefined;

    const init = () => {
      if (!window.google?.accounts?.oauth2) return false;
      clientRef.current = window.google.accounts.oauth2.initCodeClient({
        client_id: clientId,
        scope: SCOPE,
        access_type: "offline",
        prompt: "consent",
        ux_mode: "popup",
        callback: async (response) => {
          if (!response.code) {
            setIsPending(false);
            return;
          }
          try {
            const res = await api.post("/auth/google", { code: response.code });
            await handlers.current.onSuccess?.(res.data);
          } catch (error) {
            handlers.current.onError?.(error);
          } finally {
            setIsPending(false);
          }
        },
        error_callback: () => setIsPending(false),
      });
      setIsReady(true);
      return true;
    };

    if (init()) return undefined;
    // The GIS script loads async from index.html; wait for it.
    const timer = setInterval(() => init() && clearInterval(timer), 150);
    return () => clearInterval(timer);
  }, []);

  const start = useCallback(() => {
    if (!clientRef.current) {
      handlers.current.onError?.(new Error("Google sign-in is still loading. Try again in a moment."));
      return;
    }
    setIsPending(true);
    clientRef.current.requestCode();
  }, []);

  return { start, isReady, isPending };
}
