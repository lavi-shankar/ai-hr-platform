"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ProfileData = {
  fullName: string;
  college: string;
  targetRole: string;
  resumeName: string;
};

const DEFAULT_PROFILE: ProfileData = {
  fullName: "Aarav Sharma",
  college: "B.Tech Computer Science · 2026",
  targetRole: "Software Engineering Intern",
  resumeName: "Resume_2026.pdf",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("brio_profile");
    if (raw) {
      try {
        setProfile(JSON.parse(raw));
      } catch {
        // Ignore malformed local data
      }
    }
  }, []);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    localStorage.setItem("brio_profile", JSON.stringify(profile));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <main className="brio-preferences mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
            Profile and saved resume
          </h1>
          <p className="mt-2 text-sm text-[#525866]">
            Keep your default target role and resume details here so you do not have to re-enter them before every mock round.
          </p>
        </div>
        <Link
          href="/practice"
          className="btn-bouncy rounded-sm bg-[#111315] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#262A30]"
        >
          Go to Practice Room →
        </Link>
      </div>

      {/* Green Flag Status Card */}
      <section className="mb-8 border border-[#E4E6EB] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111315]">
              Green Flag verification
            </h2>
            <p className="mt-1 text-sm text-[#525866]">
              Score 80% or higher in two full practice sessions to unlock T&amp;P shortlisting eligibility.
            </p>
          </div>
          <span className="border border-[#10B981] bg-[#10B981]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#059669]">
            1 of 2 sessions complete
          </span>
        </div>
        <div className="mt-4 h-2 w-full bg-[#E4E6EB]">
          <div className="h-full w-1/2 bg-[#10B981]" />
        </div>
      </section>

      {/* Editable Profile Form */}
      <form onSubmit={handleSave} className="border border-[#E4E6EB] bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-[#111315]">
          Candidate details
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <label className="block text-xs font-medium text-[#111315]">
            Full name
            <input
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="mt-2 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#111315] outline-none focus:border-[#111315] focus:bg-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#111315]">
            College and batch
            <input
              value={profile.college}
              onChange={(e) => setProfile({ ...profile, college: e.target.value })}
              className="mt-2 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#111315] outline-none focus:border-[#111315] focus:bg-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#111315]">
            Default target role
            <input
              value={profile.targetRole}
              onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
              className="mt-2 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#111315] outline-none focus:border-[#111315] focus:bg-white"
            />
          </label>
          <label className="block text-xs font-medium text-[#111315]">
            Saved resume file
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setProfile({ ...profile, resumeName: file.name });
              }}
              className="mt-2 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] file:mr-3 file:rounded-sm file:border-0 file:bg-[#111315] file:px-3 file:py-1 file:text-xs file:font-medium file:text-white"
            />
            <span className="mt-1.5 block font-mono text-xs text-[#525866]">
              Current: {profile.resumeName}
            </span>
          </label>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-[#E4E6EB] pt-6">
          <p className="font-mono text-xs text-[#10B981]">
            {savedToast ? "Changes saved to your browser." : ""}
          </p>
          <button
            type="submit"
            className="btn-bouncy rounded-sm bg-[#111315] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#262A30]"
          >
            Save profile
          </button>
        </div>
      </form>
    </main>
  );
}