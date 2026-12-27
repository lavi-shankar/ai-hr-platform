"use client";

import Link from "next/link";
import Brand from "@/components/Brand";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/practice", label: "Practice" },
  { href: "/history", label: "History" },
  { href: "/host", label: "T&P Host" },
];

const profileMenuItems = [
  {
    href: "/profile",
    label: "Profile & saved resume",
    hint: "Manage your profile and target role",
  },
  {
    href: "/history",
    label: "Session history",
    hint: "Review saved session metrics",
  },
  {
    href: "/personalisation",
    label: "Personalisation",
    hint: "Difficulty, question mix, camera cues",
  },
  {
    href: "/settings",
    label: "Settings",
    hint: "Appearance and local preferences",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [themeOpen, setThemeOpen] = useState(false);

  const openMenu = () => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "light" || current === "dark" ? current : "system");
    setMenuOpen((prev) => !prev);
    setThemeOpen(false);
  };

  const changeTheme = (value: "system" | "light" | "dark") => {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    window.dispatchEvent(new Event("brio-theme-change"));
    try { localStorage.setItem("brio_theme", value); } catch { /* Storage may be unavailable. */ }
  };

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

  if (pathname === "/login" || pathname === "/signup") return null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E6EB] bg-[#FAFAF7]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-5 py-3 sm:px-6">
        <div className="contents">
          <Brand className="text-[26px]" />
          <nav aria-label="Main navigation" className="order-3 mt-2 flex w-full items-center gap-1 overflow-x-auto pb-1 lg:order-none lg:mt-0 lg:w-auto lg:pb-0">
            {(pathname === "/"
              ? [navLinks[0], { href: "/#features", label: "Features" }, { href: "/#how-it-works", label: "How it works" }, ...navLinks.slice(1)]
              : navLinks
            ).map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`btn-bouncy shrink-0 rounded-md px-3 py-2 text-sm font-medium ${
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
        <div className="order-2 ml-auto flex items-center gap-3 lg:order-none">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={openMenu}
              aria-expanded={menuOpen}
              aria-label="Profile menu"
              className={`btn-bouncy flex h-11 w-11 items-center justify-center rounded-full border ${
                menuOpen
                  ? "border-[#111315] bg-white text-[#111315]"
                  : "border-[#E4E6EB] bg-white text-[#111315] hover:border-[#111315]"
              }`}
            >
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" strokeLinecap="round" />
              </svg>
            </button>

            {menuOpen && (
              <div
                className="brio-profile-menu absolute right-0 mt-2 w-72 rounded-xl border border-[#E4E6EB] bg-white p-2 shadow-lg"
              >
                <div className="border-b border-[#E4E6EB] px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#111315]">Account menu</p>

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
                        onClick={() => setMenuOpen(false)}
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
                  <button
                    type="button"
                    onClick={() => setThemeOpen((value) => !value)}
                    aria-expanded={themeOpen}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-[#111315] hover:bg-[#FAFAF7]"
                  >
                    Appearance <span aria-hidden="true">{themeOpen ? "−" : "+"}</span>
                  </button>
                  {themeOpen && (
                    <div className="mx-3 mb-2 flex flex-wrap gap-1.5 border-l border-[#E4E6EB] pl-3">
                      {(["system", "light", "dark"] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={theme === value}
                          onClick={() => changeTheme(value)}
                          className={`rounded-md border px-2 py-1 text-xs capitalize ${theme === value ? "border-[#10B981] text-[#111315]" : "border-[#E4E6EB] text-[#525866]"}`}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E4E6EB] pt-1.5">
                  <Link
                    href="/login"
                    className="btn-bouncy block rounded-sm px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Go to login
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
