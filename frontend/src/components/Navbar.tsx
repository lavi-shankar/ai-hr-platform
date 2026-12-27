"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { href: "/practice", label: "Practice" },
  { href: "/history", label: "History" },
  { href: "/host", label: "T&P Host" },
];

const profileMenuItems = [
  {
    href: "/profile",
    label: "Profile & saved resume",
    hint: "Target role and Green Flag status",
  },
  {
    href: "/history",
    label: "Session history",
    hint: "Past scores, pace, and transcripts",
  },
  {
    href: "/personalisation",
    label: "Personalisation",
    hint: "Difficulty, question mix, camera cues",
  },
  {
    href: "/settings",
    label: "Settings",
    hint: "Camera, mic, and local privacy",
  },
];

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline font-display text-[24px] font-bold tracking-[-0.05em] text-[#111315]"
      aria-label="brio home"
    >
      <span>br</span>
      <span className="relative inline-flex flex-col items-center leading-none">
        <span className="mb-[3px] block h-[5px] w-[5px] bg-[#10B981]" aria-hidden="true" />
        <span className="inline-block h-[12px] w-[3.5px] bg-[#111315]" />
      </span>
      <span className="ml-[1px]">o</span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close dropdown when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E6EB] bg-[#FAFAF7]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-2 sm:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`btn-bouncy rounded-sm px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#111315] text-white"
                      : "text-[#525866] hover:bg-[#EFEFE9] hover:text-[#111315]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right corner: Start CTA + Profile Dropdown */}
        <div className="flex items-center gap-3">
          {pathname !== "/practice" && (
            <Link
              href="/practice"
              className="btn-bouncy hidden rounded-sm bg-[#111315] px-4 py-2 text-sm font-medium text-white hover:bg-[#262A30] md:inline-flex"
            >
              Start practice
            </Link>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={`btn-bouncy flex items-center gap-2.5 rounded-sm border px-3 py-1.5 text-sm font-medium ${
                menuOpen
                  ? "border-[#111315] bg-white text-[#111315]"
                  : "border-[#E4E6EB] bg-white text-[#111315] hover:border-[#111315]"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center bg-[#111315] font-mono text-xs font-semibold text-white">
                ST
              </span>
              <span className="hidden sm:inline">Profile</span>
              <svg
                className={`h-3.5 w-3.5 text-[#525866] transition-transform duration-150 ${
                  menuOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <path d="M4 6l4 4 4-4" strokeLinecap="square" />
              </svg>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 border border-[#111315] bg-white p-2"
              >
                <div className="border-b border-[#E4E6EB] px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#111315]">Student account</p>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#10B981]">
                      <span className="h-1.5 w-1.5 bg-[#10B981]" />
                      Active
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#525866]">
                    Manage your resume, history, and preferences
                  </p>
                </div>

                <div className="py-1.5">
                  {profileMenuItems.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        className={`btn-bouncy block rounded-sm px-3 py-2.5 ${
                          active
                            ? "bg-[#FAFAF7] text-[#111315]"
                            : "text-[#111315] hover:bg-[#FAFAF7]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{item.label}</span>
                          {active && <span className="h-1.5 w-1.5 bg-[#10B981]" />}
                        </div>
                        <p className="mt-0.5 text-xs text-[#525866]">{item.hint}</p>
                      </Link>
                    );
                  })}
                </div>

                <div className="border-t border-[#E4E6EB] pt-1.5">
                  <Link
                    href="/login"
                    role="menuitem"
                    className="btn-bouncy block rounded-sm px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Log out
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}