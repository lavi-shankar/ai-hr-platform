"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function Brand({ className = "" }: { className?: string }) {
  const [bounce, setBounce] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (navigationTimer.current) clearTimeout(navigationTimer.current);
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setBounce((value) => value + 1);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (navigationTimer.current) clearTimeout(navigationTimer.current);
    navigationTimer.current = setTimeout(() => {
      if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      else router.push("/");
    }, 480);
  };
  return (
    <Link
      href="/"
      aria-label="Brio home"
      className={`brio-brand font-display ${className}`}
      onClick={handleClick}
    >
      <span aria-hidden="true">br<span className="brio-brand-i"><span key={bounce} className={`brio-brand-dot ${bounce ? "brio-brand-bounce" : ""}`} /></span>o</span>
    </Link>
  );
}
