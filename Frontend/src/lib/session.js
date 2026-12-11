import { jwtDecode } from "jwt-decode";

// Everything the app keeps about the signed-in person lives under these keys.
const KEYS = ["token", "userid", "name", "email", "toLearnPreferences", "canTeachPreferences"];

/** The signed-in user decoded from the stored token, or null when signed out or the token is unreadable. */
export function getSession() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    return { id: decoded.id, name: decoded.name, email: decoded.email };
  } catch {
    clearSession();
    return null;
  }
}

/** Store a freshly issued token and the profile fields older code reads from localStorage. */
export function saveSession(token) {
  localStorage.setItem("token", token);
  const user = getSession();
  if (user) {
    localStorage.setItem("userid", user.id);
    localStorage.setItem("name", user.name);
    localStorage.setItem("email", user.email);
  }
  return user;
}

export function clearSession() {
  KEYS.forEach((key) => localStorage.removeItem(key));
}

/**
 * Where to send someone right after they sign in. Onboarding asks what they
 * want to learn first, then what they can teach.
 */
export function nextStepAfterLogin(data) {
  if (!data?.profileIncomplete) return "/";
  if (data.missing?.toLearnPreferences) return "/learn";
  if (data.missing?.canTeachPreferences) return "/teach";
  return "/";
}

export function firstName(name) {
  return (name || "").trim().split(/\s+/)[0] || "";
}
