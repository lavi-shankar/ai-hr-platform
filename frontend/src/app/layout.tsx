import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI HR Platform",
  description: "AI HR Platform starter app",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
