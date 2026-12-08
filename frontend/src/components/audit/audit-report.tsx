"use client";

import { Check, CircleHelp, ExternalLink, Minus, RotateCcw, Star, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AuditResult, CheckId, CheckStatus, IssueCode } from "@/lib/api";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";
import { PhotoCheck } from "./photo-check";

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
  if (score >= 80)
    return { key: "high", block: "bg-leaf text-white", sub: "text-white/85" } as const;
  if (score >= 50) return { key: "mid", block: "bg-wheat text-ink", sub: "text-ink/75" } as const;
  return { key: "low", block: "bg-clay text-white", sub: "text-white/90" } as const;
}

export function AuditReport({ result }: { result: AuditResult }) {
  const t = useTranslations("audit");
  const tc = useTranslations("common");
  const locale = useLocale();
  const wa = whatsappHref(tc("whatsappMessage"));
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const { place, score, checks, competitors } = result;
  const b = band(score);

  const toFix = checks.filter((c) => c.status === "failed" || c.status === "partial");
  const good = checks.filter((c) => c.status === "passed");
  const unknown = checks.filter((c) => c.status === "unknown");

  const rows = [
    {
      name: place.name,
      rating: place.rating,
      reviews: place.reviewCount,
      score,
      you: true,
      key: "you",
    },
    ...competitors.map((c) => ({
      name: c.name,
      rating: c.rating,
      reviews: c.reviewCount,
      score: c.score,
      you: false,
      key: c.mapsUri || c.name,
    })),
  ];
  const maxReviews = Math.max(1, ...rows.map((r) => r.reviews));

  return (
    <div className="grid gap-12">
      {/* Score */}
      <section
        aria-labelledby="score-title"
        className="grid overflow-hidden rounded-[32px] bg-paper-2 md:grid-cols-[300px_1fr]"
      >
        <div
          className={`flex flex-col justify-center p-8 sm:p-10 ${b.block}`}
          role="img"
          aria-label={`${t("scoreLabel")}: ${score}/100`}
        >
          <p className={`text-[15px] font-medium ${b.sub}`} aria-hidden>
            {t("scoreLabel")}
          </p>
          <p
            className="mt-1 text-[96px] leading-none font-extrabold tracking-tighter tabular-nums"
            aria-hidden
          >
            {score}
          </p>
          <p className={`mt-1 text-[15px] ${b.sub}`} aria-hidden>
            {t("outOf")}
          </p>
          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-black/15" aria-hidden>
            <div className="h-full rounded-full bg-current" style={{ width: `${score}%` }} />
          </div>
        </div>
        <div className="p-8 sm:p-10">
          {place.category && <p className="text-[15px] font-medium text-muted">{place.category}</p>}
          <h2
            id="score-title"
            className="text-[34px] leading-tight font-bold tracking-tight md:text-[40px]"
          >
            {place.name}
          </h2>
          <p className="mt-1 text-body">{place.address}</p>
          <p className="mt-6 text-[22px] font-bold tracking-tight text-ink">
            {t(`bands.${b.key}`)}
          </p>
          <p className="mt-1 text-ink">{t("summary", { count: result.issues.length })}</p>
          {place.mapsUri && (
            <a
              href={place.mapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
            >
              {t("openMaps")}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </section>

      {/* Checklist: what to fix next to what is already fine */}
      <section aria-labelledby="checklist-title">
        <h2 id="checklist-title" className="h2">
          {t("checklistTitle")}
        </h2>
        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="rounded-[28px] bg-clay-tint p-7 sm:p-8">
            <h3 className="text-[22px] font-bold tracking-tight">
              {t("toFix")} <span className="text-clay tabular-nums">({toFix.length})</span>
            </h3>
            {toFix.length === 0 ? (
              <p className="mt-4 text-ink">{t("summary", { count: 0 })}</p>
            ) : (
              <ul className="mt-5 grid gap-3">
                {toFix.map((c) => (
                  <li key={c.id} className="flex gap-4 rounded-[18px] bg-surface p-5">
                    <StatusIcon status={c.status} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="font-semibold text-ink">{t(`checks.${c.id}`)}</p>
                        <p className="text-[14px] text-muted tabular-nums">
                          {c.points} / {c.max}
                        </p>
                      </div>
                      <p className="mt-1 text-[15px] text-body">
                        {t(`recommendations.${issueFor[c.id]}`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-5">
            <div className="rounded-[28px] bg-leaf-tint p-7 sm:p-8">
              <h3 className="text-[22px] font-bold tracking-tight">
                {t("allGood")} <span className="text-leaf tabular-nums">({good.length})</span>
              </h3>
              <ul className="mt-5 grid gap-2.5">
                {good.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 text-ink">
                    <StatusIcon status={c.status} />
                    <span className="flex-1 font-medium">{t(`checks.${c.id}`)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {unknown.length > 0 && (
              <div className="rounded-[28px] bg-paper-2 p-7 sm:p-8">
                <h3 className="text-[18px] font-bold tracking-tight">{t("notChecked")}</h3>
                <ul className="mt-3 grid gap-2">
                  {unknown.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 text-ink">
                      <StatusIcon status={c.status} />
                      {t(`checks.${c.id}`)}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[14px] text-muted">{t("unknownHint")}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <PhotoCheck name={place.name} mapsUri={place.mapsUri} />

      {/* Competitors as review-count bars */}
      <section aria-labelledby="competitors-title">
        <h2 id="competitors-title" className="h2">
          {t("competitorsTitle")}
        </h2>
        {competitors.length === 0 ? (
          <p className="mt-4 text-body">{t("competitorsEmpty")}</p>
        ) : (
          <ul className="mt-8 grid gap-3">
            {rows.map((r) => (
              <li
                key={r.key}
                className={`rounded-[22px] p-5 sm:px-6 ${r.you ? "bg-leaf-tint" : "bg-paper-2"}`}
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <p className="min-w-0 flex-1 font-semibold text-ink">
                    {r.name}
                    {r.you && (
                      <span className="ml-2 rounded-full bg-leaf px-2.5 py-0.5 text-[12px] font-semibold text-white">
                        {t("you")}
                      </span>
                    )}
                  </p>
                  <Rating value={r.rating} fmt={num} />
                  <p className="text-[14px] text-muted tabular-nums">
                    {t("scoreWord")} <span className="font-bold text-ink">{r.score}</span>
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface">
                    <div
                      className={`h-full rounded-full ${r.you ? "bg-leaf" : "bg-ink/35"}`}
                      style={{ width: `${Math.max(2, (r.reviews / maxReviews) * 100)}%` }}
                    />
                  </div>
                  <p className="w-28 shrink-0 text-right text-[14px] text-ink tabular-nums">
                    <span className="font-semibold">{num.format(r.reviews)}</span>{" "}
                    {t("reviewsWord")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[13px] text-muted">{t("attribution")}</p>
      </section>

      {/* Call to action */}
      <section className="overflow-hidden rounded-[36px] bg-wheat text-ink">
        <div aria-hidden="true" className="awning" />
        <div className="px-7 pt-8 pb-10 sm:px-10 sm:pb-12">
          <h2 className="h2 max-w-[680px]">{t("ctaTitle")}</h2>
          <p className="mt-4 max-w-[560px] text-lg text-ink">{t("ctaBody")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}>
                <WhatsAppIcon className="size-5" />
                {tc("whatsappLabel")}
              </a>
            )}
            <Link href="/#pricing" className={btn.dark}>
              {t("ctaPricing")}
            </Link>
          </div>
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

function StatusIcon({ status }: { status: CheckStatus }) {
  const t = useTranslations("audit");
  const styles: Record<CheckStatus, string> = {
    passed: "bg-leaf text-white",
    partial: "bg-wheat text-ink",
    failed: "bg-clay text-white",
    unknown: "bg-surface text-muted",
  };
  const Icon = { passed: Check, partial: Minus, failed: X, unknown: CircleHelp }[status];
  return (
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-full ${styles[status]}`}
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
