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
      runAudit(candidate.placeId, locale)
        .then((result) => setState({ step: "result", result }))
        .catch((err) => setState({ step: "error", code: errorCode(err), failed: candidate }));
    },
    [locale],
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

  return (
    <div ref={topRef} className="scroll-mt-28">
      {state.step !== "result" && state.step !== "auditing" && (
        <AuditForm id="audit" className="max-w-[720px]" defaults={{ q, city }} />
      )}

      <div className="mt-10" aria-live="polite">
        {state.step === "searching" && (
          <p className="flex items-center gap-3 text-lg text-body">
            <Loader2 className="size-5 animate-spin text-leaf" aria-hidden />
            {t("searching")}
          </p>
        )}

        {state.step === "pick" && <PickList candidates={state.candidates} onPick={audit} />}

        {state.step === "auditing" && <AuditProgress name={state.candidate.name} />}

        {state.step === "result" && <AuditReport result={state.result} />}

        {state.step === "error" && (
          <div
            role="alert"
            className="max-w-[720px] rounded-[var(--radius-card-sm)] border border-clay-tint bg-surface p-6"
          >
            <p className="font-semibold text-ink">
              {t.has(`errors.${state.code}`) ? t(`errors.${state.code}`) : t("errors.generic")}
            </p>
            {state.code !== "NOT_CONFIGURED" && (
              <button
                type="button"
                onClick={() => retry(state.failed)}
                className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-paper-2"
              >
                <RotateCcw className="size-4" aria-hidden />
                {t("retry")}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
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
    return <p className="max-w-[720px] text-lg text-ink">{t("noResults")}</p>;
  }
  return (
    <section aria-labelledby="pick-title" className="max-w-[720px]">
      <h2 id="pick-title" className="font-display text-[28px] font-semibold">
        {t("pickTitle")}
      </h2>
      <p className="mt-1 text-body">{t("pickHint")}</p>
      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
        {candidates.map((c) => (
          <li key={c.placeId}>
            <button
              type="button"
              onClick={() => onPick(c)}
              className="group flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-leaf-tint/50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-tint text-leaf">
                <MapPin className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{c.name}</span>
                <span className="block text-[14px] text-muted">{c.address}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1.5 text-[14px] font-semibold text-leaf sm:inline-flex">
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
    <div className="max-w-[720px] rounded-[var(--radius-card)] border border-line bg-surface p-8">
      <p className="font-display text-[26px] font-semibold text-ink">{name}</p>
      <ol className="mt-6 grid gap-3">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-3 transition-colors ${i <= active ? "text-ink" : "text-muted/60"}`}
          >
            {i < active ? (
              <span className="grid size-5 place-items-center rounded-full bg-leaf text-white">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
            ) : i === active ? (
              <Loader2 className="size-5 animate-spin text-leaf" aria-hidden />
            ) : (
              <span className="size-5 rounded-full border-2 border-line-strong" />
            )}
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
