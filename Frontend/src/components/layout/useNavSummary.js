import { useCallback, useEffect, useState } from "react";
import { REQUESTS_CHANGED } from "../../lib/navigation";
import api from "../../services/api";

const EMPTY = {
  pending: 0,
  upcoming: 0,
  skills: 0,
};

/** The other person in a meeting, and whether the signed-in user is the one teaching. */
export function describeMeeting(meeting, userId) {
  const teacher = meeting.teacherId ?? {};
  const student = meeting.studentId ?? {};
  const teaching = String(teacher._id ?? teacher) === String(userId);
  const other = teaching ? student : teacher;
  return {
    id: meeting._id,
    skill: meeting.skillName,
    start: new Date(meeting.startTime),
    end: new Date(meeting.endTime),
    meetLink: meeting.meetLink,
    role: teaching ? "teaching" : "learning",
    withName: other?.name ?? null,
  };
}

/**
 * The counts the app sidebar shows for the signed-in person: requests waiting,
 * sessions coming up and skills added.
 * Refreshes when a request changes (REQUESTS_CHANGED).
 */
export function useNavSummary(userId) {
  const [summary, setSummary] = useState(EMPTY);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const [received, meetings, teach, learn] = await Promise.allSettled([
      api.get(`/teacher/${userId}`),
      api.get("/meet/my-calendar"),
      api.get("/getcanteachskills"),
      api.get("/gettolearnskills"),
    ]);
    const now = new Date();
    const value = (r, pick, fallback = 0) => (r.status === "fulfilled" ? pick(r.value.data) : fallback);
    const teaching = value(teach, (d) => d.canTeach?.length ?? 0);
    const learning = value(learn, (d) => d.toLearn?.length ?? 0);
    const upcoming = value(
      meetings,
      (d) => (Array.isArray(d) ? d : []).filter((m) => m.status !== "cancelled" && new Date(m.endTime) > now).length,
    );

    setSummary({
      pending: value(received, (d) => (Array.isArray(d) ? d.filter((r) => r.status === "pending").length : 0)),
      upcoming,
      skills: teaching + learning,
    });
  }, [userId]);

  useEffect(() => {
    refresh();
    window.addEventListener(REQUESTS_CHANGED, refresh);
    return () => window.removeEventListener(REQUESTS_CHANGED, refresh);
  }, [refresh]);

  return summary;
}
