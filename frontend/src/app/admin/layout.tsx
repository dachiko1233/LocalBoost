import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { site } from "@/lib/site";
import "../globals.css";

// The admin area is English-only and lives outside the [locale] routes, so it has its own root layout.
const poppins = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: `Admin · ${site.name}`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-dvh bg-paper-2 font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
