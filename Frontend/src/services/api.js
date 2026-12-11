import axios from "axios";
import API_BASE_URL from "./config";
import { clearSession } from "../lib/session";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The auth middleware answers 401 "No token provided" or 403 "Invalid or expired token".
// Other 401s (e.g. Google Calendar asking to reconnect) are left to the caller.
const SESSION_ERRORS = ["No token provided", "Invalid or expired token"];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message;
    if (SESSION_ERRORS.includes(message) && window.location.pathname !== "/login") {
      clearSession();
      window.location.assign("/login?expired=1");
    }
    return Promise.reject(error);
  },
);

export default api;
