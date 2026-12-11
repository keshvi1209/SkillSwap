import { useMemo } from "react";
import { useToast } from "@astryxdesign/core/Toast";

/**
 * Thin wrapper over Astryx's useToast with the two tones the app needs.
 * Errors stay a little longer than confirmations but still dismiss themselves.
 */
export function useNotify() {
  const showToast = useToast();

  return useMemo(
    () => ({
      success: (body, options) => showToast({ body, ...options }),
      error: (body, options) =>
        showToast({ body, type: "error", isAutoHide: true, autoHideDuration: 7000, ...options }),
      show: showToast,
    }),
    [showToast],
  );
}

/** The most useful message from an axios error. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  return error?.response?.data?.message || error?.response?.data?.error || fallback;
}
