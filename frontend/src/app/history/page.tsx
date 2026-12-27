"use client";

import Link from "next/link";
import { useState } from "react";

type PastSession = {
  id: string;
  date: string;
  role: string;
  duration: string;
  eye: number;
  posture: number;
  wpm: number;
  fillers: number;
  takeaway: string;
};

const SAMPLE_SESSIONS: PastSession[] = [
  {
    id: "sess-1",
    date: "26 Dec 2026",
    role: "Software Engineering Intern",
    duration: "09:42",
    eye: 86,
    posture: 82,
    wpm: 134,
    fillers: 3,
    takeaway: "Strong eye contact through technical questions; slight shoulder lean around 06:15.",
  },
  {
    id: "sess-2",
    date: "22 Dec 2026",
    role: "Frontend Developer Intern",
    duration: "08:18",
    eye: 74,
    posture: 79,
    wpm: 148,
    fillers: 7,
    takeaway: "Speaking pace sped up on system design follow-ups. Pause for a beat before answering.",
  },
  {
    id: "sess-3",
    date: "18 Dec 2026",
    role: "Software Engineering Intern",
    duration: "07:50",
    eye: 68,
    posture: 72,
    wpm: 121,
    fillers: 9,
    takeaway: "Looked down at notes twice during STAR questions. Keep your camera at eye level.",
  },
];

export default function HistoryPage() {
  const [filter, setFilter] = useState<"all" | "green">("all");

  const filtered = SAMPLE_SESSIONS.filter((s) =>
    filter === "green" ? Math.round((s.eye + s.posture) / 2) >= 80 : true
  );

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
            Session history
          </h1>
          <p className="mt-2 text-sm text-[#525866]">
            Compare your delivery, eye contact, and posture across mock rounds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`btn-bouncy rounded-sm border px-3.5 py-2 text-xs font-medium ${
              filter === "all"
                ? "border-[#111315] bg-[#111315] text-white"
                : "border-[#E4E6EB] bg-white text-[#525866] hover:border-[#111315]"
            }`}
          >
            All sessions ({SAMPLE_SESSIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("green")}
            className={`btn-bouncy rounded-sm border px-3.5 py-2 text-xs font-medium ${
              filter === "green"
                ? "border-[#10B981] bg-[#10B981] text-white"
                : "border-[#E4E6EB] bg-white text-[#525866] hover:border-[#111315]"
            }`}
          >
            Green Flag (80%+)
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((session) => {
          const avg = Math.round((session.eye + session.posture) / 2);
          const isGreen = avg >= 80;
          return (
            <article
              key={session.id}
              className="border border-[#E4E6EB] bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E6EB] pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#111315]">
                    {session.role}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#525866]">
                    {session.date} · Duration {session.duration}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 font-mono text-xs font-semibold ${
                    isGreen
                      ? "bg-[#10B981] text-white"
                      : "border border-[#E4E6EB] bg-[#FAFAF7] text-[#111315]"
                  }`}
                >
                  {isGreen ? `Green Flag · ${avg}%` : `Readiness · ${avg}%`}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#525866]">Eye contact</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111315]">
                    {session.eye}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525866]">Posture</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111315]">
                    {session.posture}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525866]">Speaking pace</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111315]">
                    {session.wpm} WPM
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525866]">Filler words</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111315]">
                    {session.fillers}
                  </p>
                </div>
              </div>

              <p className="mt-4 border-t border-[#E4E6EB] pt-4 text-sm text-[#525866]">
                {session.takeaway}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-8 border border-[#E4E6EB] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#525866]">
          Ready to beat your last readiness score?
        </p>
        <Link
          href="/practice"
          className="btn-bouncy rounded-sm bg-[#111315] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#262A30]"
        >
          Start new mock session →
        </Link>
      </div>
    </main>
  );
}