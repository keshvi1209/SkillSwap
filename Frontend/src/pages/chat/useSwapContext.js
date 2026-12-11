import { useEffect, useState } from "react";
import api from "../../services/api";
import { fetchBookings } from "../requests/requestStatus";

const key = (email) => String(email || "").trim().toLowerCase();

/**
 * What you and each person you message are swapping, keyed by their email:
 * their user id (for a profile link), your next session together, and the
 * newest pending request between you. Loaded once; failures leave it empty.
 */
export function useSwapContext(userId) {
  const [byEmail, setByEmail] = useState({});

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([fetchBookings(api), api.get("/meet/my-calendar")]).then(([bookings, meetings]) => {
      if (cancelled) return;
      const map = {};
      const entry = (email) => (map[key(email)] ??= { id: null, nextSession: null, pendingRequest: null });
      const now = new Date();

      for (const booking of bookings.status === "fulfilled" ? bookings.value : []) {
        const teaching = String(booking.teacherId) === String(userId);
        const otherEmail = teaching ? booking.studentEmail || booking.student?.email : booking.teacher?.email;
        if (!otherEmail) continue;
        const item = entry(otherEmail);
        item.id ??= teaching ? booking.studentId : booking.teacherId;
        // /history is newest first, so the first pending one is the newest.
        if (booking.status === "pending" && !item.pendingRequest) {
          item.pendingRequest = { id: booking._id, skill: booking.skillName, received: teaching };
        }
      }

      const list = meetings.status === "fulfilled" && Array.isArray(meetings.value.data) ? meetings.value.data : [];
      for (const meeting of list) {
        if (meeting.status === "cancelled" || new Date(meeting.endTime) <= now) continue;
        const teaching = String(meeting.teacherId?._id ?? meeting.teacherId) === String(userId);
        const other = teaching ? meeting.studentId : meeting.teacherId;
        if (!other?.email) continue;
        const item = entry(other.email);
        item.id ??= other._id;
        const start = new Date(meeting.startTime);
        if (!item.nextSession || start < item.nextSession.start) {
          item.nextSession = {
            skill: meeting.skillName,
            start,
            end: new Date(meeting.endTime),
            meetLink: meeting.meetLink,
            teaching,
          };
        }
      }

      setByEmail(map);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (email) => byEmail[key(email)] ?? null;
}
