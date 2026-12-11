import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { clearSession, getSession, saveSession } from "../lib/session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Read the stored session synchronously so the first render already knows who is signed in.
  const [user, setUser] = useState(getSession);

  const signIn = useCallback((token) => {
    const next = saveSession(token);
    setUser(next);
    return next;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, setUser, signIn, signOut }), [user, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
