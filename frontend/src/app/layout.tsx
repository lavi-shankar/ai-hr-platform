import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brio | Interview Readiness",
  description: "AI mock interview practice and readiness feedback for students and placement teams.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
