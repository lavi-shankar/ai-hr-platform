"use client";

import { useEffect, useState } from "react";

type Theme = "system" | "dark" | "light";

const themes: { value: Theme; label: string; description: string }[] = [
  { value: "system", label: "System default", description: "Match your device appearance" },
  { value: "dark", label: "Dark", description: "Use a dark appearance" },
  { value: "light", label: "Light", description: "Use a light appearance" },
];

export default function SettingsPage() {
  const [cleared, setCleared] = useState(false);
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const syncTheme = () => {
      const saved = document.documentElement.dataset.theme;
      if (saved === "system" || saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    };
    syncTheme();
    window.addEventListener("brio-theme-change", syncTheme);
    return () => window.removeEventListener("brio-theme-change", syncTheme);
  }, []);

  const changeTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event("brio-theme-change"));
    try {
      localStorage.setItem("brio_theme", nextTheme);
    } catch {
      // The selection still applies to this page if browser storage is unavailable.
    }
  };

  const clearLocalData = () => {
    localStorage.removeItem("brio_profile");
    localStorage.removeItem("brio_personalisation");
    setCleared(true);
    setTimeout(() => setCleared(false), 2500);
  };

  return (
    <main className="brio-preferences mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
          Settings and privacy
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Control how your camera, microphone, and local browser data are handled.
        </p>
      </div>

      <div className="space-y-6">
        <section className="border border-[#E4E6EB] bg-white p-6">
          <fieldset>
            <legend className="font-display text-base font-semibold text-[#111315]">
              Theme
            </legend>
            <p className="mt-2 text-sm text-[#525866]">Choose how Brio looks on this device.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {themes.map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${theme === option.value ? "border-[#10B981] bg-[#10B981]/10" : "border-[#E4E6EB]"}`}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={option.value}
                    checked={theme === option.value}
                    onChange={() => changeTheme(option.value)}
                    className="mt-1 accent-[#10B981]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#111315]">{option.label}</span>
                    <span className="mt-1 block text-xs text-[#525866]">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="border border-[#E4E6EB] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#111315]">
            On-device video guarantee
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#525866]">
            MediaPipe Face and Pose landmarkers run locally inside your browser tab. Zero video frames are ever uploaded to Brio’s backend or stored in Supabase.
          </p>
        </section>

        <section className="border border-[#E4E6EB] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111315]">
                Clear local preferences
              </h2>
              <p className="mt-1 text-sm text-[#525866]">
                Resets your saved profile details and personalisation settings stored in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={clearLocalData}
              className="btn-bouncy rounded-sm border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:border-rose-600"
            >
              Reset local data
            </button>
          </div>
          {cleared && (
            <p className="mt-3 font-mono text-xs text-[#10B981]">
              Local browser data cleared.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
