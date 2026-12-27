export type HistorySession = {
  id: string;
  date: string;
  role: string;
  duration: string;
  eye: number;
  posture: number;
  wpm: number;
  fillers: number;
};

export function readSessionHistory(): HistorySession[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("brio_session_history") || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((s): s is HistorySession =>
      s && typeof s.id === "string" && typeof s.date === "string" &&
      typeof s.role === "string" && typeof s.duration === "string" &&
      [s.eye, s.posture, s.wpm, s.fillers].every(Number.isFinite)
    );
  } catch {
    return [];
  }
}

export function saveSessionHistory(session: HistorySession) {
  try {
    localStorage.setItem("brio_session_history", JSON.stringify([session, ...readSessionHistory()].slice(0, 100)));
  } catch {
    // Storage may be unavailable.
  }
}
