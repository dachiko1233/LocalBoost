"use client";

import { CreditCard, ExternalLink, LogOut, MapPin, SearchCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import type { LeadStatus } from "@/lib/admin-api";
import { adminApi } from "@/lib/admin-api";
import { site } from "@/lib/site";

export const statusLabel: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  client: "Client",
  lost: "Lost",
};

/** Dot + text colours per status; the label is always shown so colour is never the only cue. */
export const statusTone: Record<LeadStatus, { dot: string; pill: string; bar: string }> = {
  new: { dot: "bg-clay", pill: "bg-clay-tint text-clay-dark", bar: "bg-clay" },
  contacted: { dot: "bg-[#c99a00]", pill: "bg-wheat/45 text-ink", bar: "bg-wheat" },
  client: { dot: "bg-leaf", pill: "bg-leaf-tint text-leaf-dark", bar: "bg-leaf" },
  lost: { dot: "bg-muted", pill: "bg-paper-2 text-muted", bar: "bg-line-strong" },
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  const t = statusTone[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${t.pill}`}
    >
      <span className={`size-1.5 rounded-full ${t.dot}`} aria-hidden />
      {statusLabel[status]}
    </span>
  );
}

export function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-muted">—</span>;
  const tone =
    score >= 70
      ? "bg-leaf-tint text-leaf-dark"
      : score >= 40
        ? "bg-wheat/45 text-ink"
        : "bg-clay-tint text-clay-dark";
  return (
    <span
      className={`inline-flex min-w-9 justify-center rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums ${tone}`}
    >
      {score}
    </span>
  );
}

const avatarTones = [
  "bg-leaf-tint text-leaf-dark",
  "bg-clay-tint text-clay-dark",
  "bg-wheat/60 text-ink",
  "bg-forest text-wheat",
];

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const clean = name.replace(/^test\s*—\s*/i, "");
  const initials =
    clean
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?";
  let h = 0;
  for (const ch of clean) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-bold ${avatarTones[h % avatarTones.length]} ${
        size === "lg" ? "size-14 text-lg" : "size-9 text-[13px]"
      }`}
    >
      {initials}
    </span>
  );
}

export const issueLabel: Record<string, string> = {
  NOT_OPERATIONAL: "Shown as closed on Google",
  NO_PHONE: "No phone number",
  NO_WEBSITE: "No website or booking link",
  NO_HOURS: "No opening hours",
  NO_DESCRIPTION: "No description",
  FEW_PHOTOS: "Few photos",
  LOW_RATING: "Low rating",
  LOW_REVIEW_COUNT: "Few reviews",
  BEHIND_COMPETITORS: "Fewer reviews than nearby places",
};

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(iso: string) {
  return iso ? dateFmt.format(new Date(iso)) : "—";
}

const rel = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "today", "yesterday", "3 days ago"… with the full date available as a tooltip. */
export function TimeAgo({ iso }: { iso: string }) {
  const [now] = useState(() => Date.now());
  if (!iso) return <span>—</span>;
  const d = new Date(iso);
  const days = Math.round((d.getTime() - now) / 86_400_000);
  let text: string;
  if (days > -1) {
    const hours = Math.round((d.getTime() - now) / 3_600_000);
    text = hours > -1 ? "just now" : rel.format(hours, "hour");
  } else if (days > -30) text = rel.format(days, "day");
  else text = dateFmt.format(d).split(",")[0] ?? "";
  return (
    <time dateTime={iso} title={formatDate(iso)}>
      {text}
    </time>
  );
}

export const languageName: Record<string, string> = { en: "English", el: "Greek", ru: "Russian" };

const awning =
  "repeating-linear-gradient(90deg, var(--color-clay) 0 18px, var(--color-paper) 18px 36px)";

export function AdminShell({ email, children }: { email?: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const logout = async () => {
    await adminApi.logout().catch(() => {});
    router.replace("/admin/login");
  };
  const onLeads = pathname === "/admin" || pathname.startsWith("/admin/leads");
  const onChecks = pathname.startsWith("/admin/checks");
  const onPayments = pathname.startsWith("/admin/payments");

  const navItem = (active: boolean) =>
    `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
      active ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"
    }`;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="sticky top-0 z-20 bg-forest text-white lg:h-dvh">
        <div className="h-2.5" style={{ background: awning }} aria-hidden />
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:h-[calc(100dvh-10px)] lg:flex-col lg:items-stretch lg:px-4 lg:py-6">
          <div className="flex items-center gap-6 lg:flex-col lg:items-stretch">
            <Link href="/admin" className="flex items-center gap-2 px-1 lg:px-3">
              <MapPin className="size-5 text-wheat" strokeWidth={2.25} aria-hidden />
              <span className="text-lg font-extrabold tracking-tight">{site.name}</span>
            </Link>
            <nav aria-label="Admin" className="hidden lg:mt-4 lg:block lg:space-y-1">
              <Link
                href="/admin"
                className={navItem(onLeads)}
                aria-current={onLeads ? "page" : undefined}
              >
                <Users className="size-[18px]" aria-hidden />
                Leads
              </Link>
              <Link
                href="/admin/checks"
                className={navItem(onChecks)}
                aria-current={onChecks ? "page" : undefined}
              >
                <SearchCheck className="size-[18px]" aria-hidden />
                Free checks
              </Link>
              <Link
                href="/admin/payments"
                className={navItem(onPayments)}
                aria-current={onPayments ? "page" : undefined}
              >
                <CreditCard className="size-[18px]" aria-hidden />
                Payments
              </Link>
              <a href="/" target="_blank" rel="noopener noreferrer" className={navItem(false)}>
                <ExternalLink className="size-[18px]" aria-hidden />
                View website
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2 lg:block lg:space-y-3">
            {email && (
              <div className="hidden rounded-xl bg-white/6 px-3 py-2.5 lg:block">
                <p className="text-[11px] font-semibold tracking-wider text-white/50 uppercase">
                  Signed in
                </p>
                <p className="truncate text-sm text-white/90" title={email}>
                  {email}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogOut className="size-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-6 sm:px-8 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export function Notice({
  tone = "error",
  children,
}: {
  tone?: "error" | "info";
  children: ReactNode;
}) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-sm ${
        tone === "error" ? "bg-clay-tint text-clay-dark" : "bg-surface text-body"
      }`}
    >
      {children}
    </p>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-line/70 ${className}`} aria-hidden />;
}
