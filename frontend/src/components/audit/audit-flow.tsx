"use client";

import { ArrowRight, Check, Loader2, MapPin, RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { AuditForm } from "@/components/audit-form";
import { ApiError, runAudit, searchPlaces, type AuditResult, type Candidate } from "@/lib/api";
import { AuditReport } from "./audit-report";

type State =
  | { step: "idle" }
  | { step: "searching" }
  | { step: "pick"; candidates: Candidate[] }
  | { step: "auditing"; candidate: Candidate }
  | { step: "result"; result: AuditResult }
  // `failed` remembers what to repeat on "Try again": the search, or the audit of one business.
  | { step: "error"; code: string; failed: Candidate | "search" };

const errorCode = (err: unknown) => (err instanceof ApiError ? err.code : "generic");

/** Search → pick your business → score. Starts searching right away when q is given. */
export function AuditFlow({ q, city }: { q: string; city: string }) {
  const t = useTranslations("audit");
  const locale = useLocale();
  const [state, setState] = useState<State>(q ? { step: "searching" } : { step: "idle" });
  // Bumped by "Try again" on a failed search to re-run the search effect.
  const [searchAttempt, setSearchAttempt] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  const audit = useCallback(
    (candidate: Candidate) => {
      setState({ step: "auditing", candidate });
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      runAudit(candidate.placeId, locale, q, city)
        .then((result) => setState({ step: "result", result }))
        .catch((err) => setState({ step: "error", code: errorCode(err), failed: candidate }));
    },
    [locale, q, city],
  );

  useEffect(() => {
    if (!q) return;
    let cancelled = false;
    searchPlaces(q, city, locale)
      .then((candidates) => !cancelled && setState({ step: "pick", candidates }))
      .catch(
        (err) => !cancelled && setState({ step: "error", code: errorCode(err), failed: "search" }),
      );
    return () => {
      cancelled = true;
    };
  }, [q, city, locale, searchAttempt]);

  function retry(failed: Candidate | "search") {
    if (failed === "search") {
      setState({ step: "searching" });
      setSearchAttempt((n) => n + 1);
    } else {
      audit(failed);
    }
  }

  if (state.step === "result") {
    return (
      <div ref={topRef} className="scroll-mt-28">
        <AuditReport result={state.result} />
      </div>
    );
  }

  return (
    <div
      ref={topRef}
      className="grid scroll-mt-28 items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14"
    >
      <div className="min-w-0">
        {state.step === "auditing" ? (
          <AuditProgress name={state.candidate.name} />
        ) : (
          <div className="rounded-[32px] bg-wheat p-3 sm:p-4">
            <AuditForm id="audit" className="border-transparent" defaults={{ q, city }} />
          </div>
        )}

        <div className="mt-10 empty:hidden" aria-live="polite">
          {state.step === "searching" && (
            <p className="flex items-center gap-3 text-lg text-ink">
              <Loader2 className="size-5 animate-spin text-leaf" aria-hidden />
              {t("searching")}
            </p>
          )}

          {state.step === "pick" && <PickList candidates={state.candidates} onPick={audit} />}

          {state.step === "error" && (
            <div role="alert" className="rounded-[24px] bg-clay-tint p-6">
              <p className="font-semibold text-ink">
                {t.has(`errors.${state.code}`) ? t(`errors.${state.code}`) : t("errors.generic")}
              </p>
              {state.code !== "NOT_CONFIGURED" && (
                <button
                  type="button"
                  onClick={() => retry(state.failed)}
                  className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-leaf"
                >
                  <RotateCcw className="size-4" aria-hidden />
                  {t("retry")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <WhatWeCheck />
    </div>
  );
}

const checkIds = [
  "operational",
  "phone",
  "website",
  "hours",
  "description",
  "photos",
  "rating",
  "reviews",
  "competitors",
] as const;

/** Receipt listing the nine checks, so people know what they are about to get. */
function WhatWeCheck() {
  const t = useTranslations("audit");
  return (
    <aside className="relative mx-auto w-full max-w-[380px]" aria-labelledby="look-title">
      <div className="receipt-edge rotate-1 bg-surface px-7 pt-7 pb-11 shadow-[0_30px_50px_-28px_rgb(28_26_23/0.45)] ring-1 ring-line">
        <h2 id="look-title" className="text-[22px] font-bold tracking-tight">
          {t("lookTitle")}
        </h2>
        <p className="mt-1 text-[14px] text-muted">{t("lookNote")}</p>
        <ul className="mt-4 border-t-2 border-dashed border-line-strong pt-2">
          {checkIds.map((id) => (
            <li key={id} className="flex items-start gap-3 py-1.5 text-[15px] text-ink">
              <MapPin className="mt-1 size-4 shrink-0 text-clay" aria-hidden />
              {t(`checks.${id}`)}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function PickList({
  candidates,
  onPick,
}: {
  candidates: Candidate[];
  onPick: (c: Candidate) => void;
}) {
  const t = useTranslations("audit");
  if (candidates.length === 0) {
    return <p className="text-lg text-ink">{t("noResults")}</p>;
  }
  return (
    <section aria-labelledby="pick-title">
      <h2 id="pick-title" className="text-[28px] font-bold tracking-tight">
        {t("pickTitle")}
      </h2>
      <p className="mt-1 text-body">{t("pickHint")}</p>
      <ul className="mt-6 grid gap-3">
        {candidates.map((c) => (
          <li key={c.placeId}>
            <button
              type="button"
              onClick={() => onPick(c)}
              className="group flex w-full cursor-pointer items-center gap-4 rounded-[22px] bg-paper-2 p-4 text-left transition-colors hover:bg-leaf-tint sm:p-5"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-leaf text-white">
                <MapPin className="size-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold text-ink">{c.name}</span>
                <span className="block text-[14px] text-muted">{c.address}</span>
              </span>
              <span className="hidden h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-semibold text-white transition-colors group-hover:bg-leaf sm:inline-flex">
                {t("pick")}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shows the three steps while the audit runs (≈1–3 s), advancing on a timer. */
function AuditProgress({ name }: { name: string }) {
  const t = useTranslations("audit");
  const steps = t.raw("steps") as string[];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => Math.min(a + 1, steps.length - 1)), 900);
    return () => clearInterval(id);
  }, [steps.length]);

  return (
    <div className="rounded-[32px] bg-wheat p-8 sm:p-10">
      <p className="text-[28px] font-bold tracking-tight text-ink">{name}</p>
      <ol className="mt-6 grid gap-3">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-3 transition-colors ${i <= active ? "font-medium text-ink" : "text-ink/45"}`}
          >
            {i < active ? (
              <span className="grid size-5 place-items-center rounded-full bg-leaf text-white">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
            ) : i === active ? (
              <Loader2 className="size-5 animate-spin text-leaf" aria-hidden />
            ) : (
              <span className="size-5 rounded-full border-2 border-ink/25" />
            )}
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
