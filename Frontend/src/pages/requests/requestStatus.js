// Display rules for booking request statuses, shared by the list and the detail page.
// `tone` colours the status pill: highlighter yellow only where something waits on you.
export const STATUS = {
  pending: { label: "Pending", tone: "bg-ls-highlight text-ls-on-highlight" },
  accepted: { label: "Accepted", tone: "bg-ls-sage text-ls-primary" },
  rejected: { label: "Declined", tone: "border border-ls-line text-ls-ink-2" },
  cancelled: { label: "Withdrawn", tone: "border border-dashed border-ls-line text-ls-ink-2" },
};

// A request you sent that's still pending waits on someone else, so it isn't yellow.
const AWAITING = { label: "Awaiting reply", tone: "border border-dashed border-ls-primary/50 text-ls-primary" };

export const statusOf = (value, { sent = false } = {}) =>
  sent && value === "pending"
    ? AWAITING
    : STATUS[value] ?? { label: value || "Unknown", tone: "border border-ls-line text-ls-ink-2" };

/** Every booking the signed-in person is part of, as teacher or student, newest first. */
export async function fetchBookings(api) {
  const { data } = await api.get("/history");
  return Array.isArray(data?.data) ? data.data : [];
}
