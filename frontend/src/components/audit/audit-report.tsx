"use client";

import { Check, CircleHelp, ExternalLink, Minus, RotateCcw, Star, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AuditResult, CheckId, CheckStatus, IssueCode } from "@/lib/api";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";

// Which issue code a failed/partial check maps to (same mapping as the backend).
const issueFor: Record<CheckId, IssueCode> = {
  operational: "NOT_OPERATIONAL",
  phone: "NO_PHONE",
  website: "NO_WEBSITE",
  hours: "NO_HOURS",
  description: "NO_DESCRIPTION",
  photos: "FEW_PHOTOS",
  rating: "LOW_RATING",
  reviews: "LOW_REVIEW_COUNT",
  competitors: "BEHIND_COMPETITORS",
};

function band(score: number) {
  if (score >= 80) return { key: "high", color: "var(--color-leaf)" } as const;
  if (score >= 50) return { key: "mid", color: "#b7892a" } as const;
  return { key: "low", color: "var(--color-clay)" } as const;
}

export function AuditReport({ result }: { result: AuditResult }) {
  const t = useTranslations("audit");
  const tc = useTranslations("common");
  const locale = useLocale();
  const wa = whatsappHref(tc("whatsappMessage"));
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const { place, score, checks, competitors } = result;
  const b = band(score);

  // Problems first, then could-not-check, then passed.
  const order: Record<CheckStatus, number> = { failed: 0, partial: 1, unknown: 2, passed: 3 };
  const sorted = [...checks].sort((x, y) => order[x.status] - order[y.status]);

  return (
    <div className="grid gap-8">
      {/* Score */}
      <section
        aria-labelledby="score-title"
        className="grid items-center gap-8 rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:p-10 md:grid-cols-[auto_1fr]"
      >
        <ScoreRing score={score} color={b.color} label={t("scoreLabel")} />
        <div>
          <p className="text-[14px] font-semibold text-muted">{place.category}</p>
          <h2 id="score-title" className="font-display text-[34px] leading-tight font-semibold">
            {place.name}
          </h2>
          <p className="mt-1 text-body">{place.address}</p>
          <p className="mt-5 text-xl font-semibold" style={{ color: b.color }}>
            {t(`bands.${b.key}`)}
          </p>
          <p className="mt-1 text-ink">{t("summary", { count: result.issues.length })}</p>
          {place.mapsUri && (
            <a
              href={place.mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
            >
              {t("openMaps")}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </section>

      {/* Checklist */}
      <section aria-labelledby="checklist-title">
        <h2 id="checklist-title" className="font-display text-[28px] font-semibold">
          {t("checklistTitle")}
        </h2>
        <ul className="mt-5 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
          {sorted.map((c) => (
            <li key={c.id} className="flex gap-4 px-5 py-4 sm:px-6">
              <StatusIcon status={c.status} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="font-semibold text-ink">{t(`checks.${c.id}`)}</p>
                  <p className="text-[14px] text-muted tabular-nums">
                    {c.status === "unknown" ? t("status.unknown") : `${c.points} / ${c.max}`}
                  </p>
                </div>
                {(c.status === "failed" || c.status === "partial") && (
                  <p className="mt-1 text-[15px] text-body">
                    {t(`recommendations.${issueFor[c.id]}`)}
                  </p>
                )}
                {c.status === "unknown" && (
                  <p className="mt-1 text-[14px] text-muted">{t("unknownHint")}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Competitors */}
      <section aria-labelledby="competitors-title">
        <h2 id="competitors-title" className="font-display text-[28px] font-semibold">
          {t("competitorsTitle")}
        </h2>
        {competitors.length === 0 ? (
          <p className="mt-3 text-body">{t("competitorsEmpty")}</p>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
            <table className="w-full min-w-[480px] text-left text-[15px]">
              <thead className="border-b border-line text-[13px] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {t("colName")}
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    {t("colRating")}
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">
                    {t("colReviews")}
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    {t("colScore")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr className="bg-leaf-tint/60">
                  <th scope="row" className="px-5 py-3.5 font-semibold text-ink">
                    {place.name}{" "}
                    <span className="ml-1 rounded-full bg-leaf px-2 py-0.5 text-[11px] font-bold text-white">
                      {t("you")}
                    </span>
                  </th>
                  <td className="px-3 py-3.5">
                    <Rating value={place.rating} fmt={num} />
                  </td>
                  <td className="px-3 py-3.5 text-right tabular-nums">
                    {num.format(place.reviewCount)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold tabular-nums">{score}</td>
                </tr>
                {competitors.map((c) => (
                  <tr key={c.mapsUri || c.name}>
                    <th scope="row" className="px-5 py-3.5 font-medium text-ink">
                      {c.name}
                    </th>
                    <td className="px-3 py-3.5">
                      <Rating value={c.rating} fmt={num} />
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {num.format(c.reviewCount)}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{c.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[13px] text-muted">{t("attribution")}</p>
      </section>

      {/* Call to action */}
      <section className="rounded-[var(--radius-card)] bg-forest p-8 text-white sm:p-10">
        <h2 className="font-display text-[30px] leading-tight font-semibold text-white!">
          {t("ctaTitle")}
        </h2>
        <p className="mt-2 max-w-[560px] text-white/80">{t("ctaBody")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}>
              <WhatsAppIcon className="size-5" />
              {tc("whatsappLabel")}
            </a>
          )}
          <Link href="/#pricing" className={`${btn.outline} border-transparent`}>
            {t("ctaPricing")}
          </Link>
        </div>
      </section>

      <div>
        <Link
          href="/audit"
          className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          <RotateCcw className="size-4" aria-hidden />
          {t("checkAnother")}
        </Link>
      </div>
    </div>
  );
}

function ScoreRing({ score, color, label }: { score: number; color: string; label: string }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative mx-auto size-44 shrink-0"
      role="img"
      aria-label={`${label}: ${score}/100`}
    >
      <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden>
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--color-line)" strokeWidth="12" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          className="transition-[stroke-dasharray] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center" aria-hidden>
        <span className="font-display text-[52px] leading-none font-semibold text-ink tabular-nums">
          {score}
        </span>
        <span className="mt-1 text-[13px] font-medium text-muted">{label}</span>
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: CheckStatus }) {
  const t = useTranslations("audit");
  const styles: Record<CheckStatus, string> = {
    passed: "bg-leaf text-white",
    partial: "bg-[#f3e6c4] text-[#7a5a14]",
    failed: "bg-clay-tint text-clay",
    unknown: "bg-paper-2 text-muted",
  };
  const Icon = { passed: Check, partial: Minus, failed: X, unknown: CircleHelp }[status];
  return (
    <span
      className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${styles[status]}`}
      title={t(`status.${status}`)}
    >
      <Icon className="size-4" strokeWidth={2.5} aria-hidden />
      <span className="sr-only">{t(`status.${status}`)}</span>
    </span>
  );
}

function Rating({ value, fmt }: { value: number | null; fmt: Intl.NumberFormat }) {
  if (value === null) return <span className="text-muted">—</span>;
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      {fmt.format(value)}
      <Star className="size-3.5 fill-star text-star" aria-hidden />
    </span>
  );
}
