"use client";

import Link from "next/link";
import { useState } from "react";

import { useEffect } from "react";
import { readSessionHistory, type HistorySession } from "@/lib/sessionHistory";

export default function HistoryPage() {
  const [sessions, setSessions] = useState<HistorySession[]>([]);
  useEffect(() => {
    setSessions(readSessionHistory());
  }, []);
  const [filter, setFilter] = useState<"all" | "green">("all");

  const filtered = sessions.filter((s) =>
    filter === "green" ? Math.round((s.eye + s.posture) / 2) >= 80 : true
  );

  return (
    <main className="brio-preferences mx-auto max-w-5xl px-6 py-10">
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
            All sessions ({sessions.length})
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
            80%+ scores
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {!filtered.length && (
          <p className="border border-[#E4E6EB] bg-white p-6 text-sm text-[#525866]">
            {sessions.length ? "No sessions match this filter." : "Complete a practice interview to see your sessions here. History is saved in this browser."}
          </p>
        )}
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
                    {new Date(session.date).toLocaleDateString()} · Duration {session.duration}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 font-mono text-xs font-semibold ${
                    isGreen
                      ? "bg-[#10B981] text-white"
                      : "border border-[#E4E6EB] bg-[#FAFAF7] text-[#111315]"
                  }`}
                >
                  {isGreen ? `Score · ${avg}%` : `Readiness · ${avg}%`}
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