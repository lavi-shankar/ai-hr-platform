"use client";

import { useEffect, useState } from "react";

type Preferences = {
  difficulty: "Intern / Fresher" | "SDE-1" | "Senior";
  focus: "Balanced (Tech + STAR)" | "Deep Technical" | "Behavioral STAR";
  readAloud: boolean;
  liveCues: boolean;
};

const DEFAULT_PREFS: Preferences = {
  difficulty: "Intern / Fresher",
  focus: "Balanced (Tech + STAR)",
  readAloud: true,
  liveCues: true,
};

export default function PersonalisationPage() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("brio_personalisation");
    if (raw) {
      try {
        setPrefs(JSON.parse(raw));
      } catch {
        // Ignore invalid JSON
      }
    }
  }, []);

  const savePrefs = (next: Preferences) => {
    setPrefs(next);
    localStorage.setItem("brio_personalisation", JSON.stringify(next));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <main className="brio-preferences mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
            Personalisation
          </h1>
          <p className="mt-2 text-sm text-[#525866]">
            Tune how Brio generates questions and coaches you during live practice.
          </p>
        </div>
        {saved && (
          <span className="font-mono text-xs font-medium text-[#10B981]">
            Preferences saved
          </span>
        )}
      </div>

      <div className="space-y-6">
        <section className="border border-[#E4E6EB] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#111315]">
            Interview difficulty
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Controls how deep the follow-up technical questions go.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {(["Intern / Fresher", "SDE-1", "Senior"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => savePrefs({ ...prefs, difficulty: level })}
                className={`btn-bouncy rounded-sm border px-4 py-2.5 text-sm font-medium ${
                  prefs.difficulty === level
                    ? "border-[#111315] bg-[#111315] text-white"
                    : "border-[#E4E6EB] bg-[#FAFAF7] text-[#111315] hover:border-[#111315]"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </section>

        <section className="border border-[#E4E6EB] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#111315]">
            Question mix
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Choose what the five generated questions prioritize from your resume.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {(["Balanced (Tech + STAR)", "Deep Technical", "Behavioral STAR"] as const).map(
              (focus) => (
                <button
                  key={focus}
                  type="button"
                  onClick={() => savePrefs({ ...prefs, focus })}
                  className={`btn-bouncy rounded-sm border px-4 py-2.5 text-sm font-medium ${
                    prefs.focus === focus
                      ? "border-[#111315] bg-[#111315] text-white"
                      : "border-[#E4E6EB] bg-[#FAFAF7] text-[#111315] hover:border-[#111315]"
                  }`}
                >
                  {focus}
                </button>
              )
            )}
          </div>
        </section>

        <section className="divide-y divide-[#E4E6EB] border border-[#E4E6EB] bg-white">
          <div className="flex items-center justify-between gap-4 p-6">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111315]">
                Read questions aloud
              </h2>
              <p className="mt-1 text-sm text-[#525866]">
                Uses your browser’s speech synthesis to ask each question out loud.
              </p>
            </div>
            <button
              type="button"
              onClick={() => savePrefs({ ...prefs, readAloud: !prefs.readAloud })}
              className={`btn-bouncy rounded-sm px-4 py-2 font-mono text-xs font-semibold ${
                prefs.readAloud
                  ? "bg-[#10B981] text-white"
                  : "border border-[#E4E6EB] bg-[#FAFAF7] text-[#525866]"
              }`}
            >
              {prefs.readAloud ? "Enabled" : "Off"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-6">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111315]">
                Live posture and gaze cues
              </h2>
              <p className="mt-1 text-sm text-[#525866]">
                Shows subtle real-time reminders on the camera frame when eye contact or posture drops below 60%.
              </p>
            </div>
            <button
              type="button"
              onClick={() => savePrefs({ ...prefs, liveCues: !prefs.liveCues })}
              className={`btn-bouncy rounded-sm px-4 py-2 font-mono text-xs font-semibold ${
                prefs.liveCues
                  ? "bg-[#10B981] text-white"
                  : "border border-[#E4E6EB] bg-[#FAFAF7] text-[#525866]"
              }`}
            >
              {prefs.liveCues ? "Enabled" : "Off"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}