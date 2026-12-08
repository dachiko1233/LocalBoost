"use client";

import { Camera, Check, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";

const shots = ["outside", "inside", "products", "menu", "team", "fresh"] as const;
type Shot = (typeof shots)[number];

/**
 * Google doesn't return photos for EEA-billed projects, so the owner checks their own photos
 * against the shots customers look for. Missing ones become a ready-made WhatsApp message.
 */
export function PhotoCheck({ name, mapsUri }: { name: string; mapsUri: string }) {
  const t = useTranslations("audit.photos");
  const [have, setHave] = useState<Set<Shot>>(new Set());
  const missing = shots.filter((s) => !have.has(s));
  const done = shots.length - missing.length;

  const toggle = (s: Shot) =>
    setHave((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });

  const wa = whatsappHref(
    t("askMessage", { name, list: missing.map((s) => t(`shots.${s}`).toLowerCase()).join("; ") }),
  );

  return (
    <section
      aria-labelledby="photos-title"
      className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14"
    >
      <div>
        <span
          aria-hidden="true"
          className="grid size-16 place-items-center rounded-[20px] bg-clay text-white"
        >
          <Camera className="size-8" />
        </span>
        <h2 id="photos-title" className="h2 mt-6">
          {t("title")}
        </h2>
        <p className="mt-4 max-w-[480px] text-lg">{t("intro")}</p>
        {mapsUri && (
          <a
            href={mapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn.dark} mt-7`}
          >
            {t("open")}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        )}
      </div>

      <div className="rounded-[28px] bg-paper-2 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface" aria-hidden>
            <div
              className="h-full rounded-full bg-leaf transition-[width] duration-300"
              style={{ width: `${(done / shots.length) * 100}%` }}
            />
          </div>
          <p className="text-[15px] font-semibold text-ink tabular-nums" aria-live="polite">
            {t("progress", { done, total: shots.length })}
          </p>
        </div>

        <ul className="mt-5 grid gap-2.5">
          {shots.map((s) => {
            const on = have.has(s);
            return (
              <li key={s}>
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-[18px] p-4 transition-colors ${
                    on ? "bg-leaf-tint" : "bg-surface hover:bg-wheat/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(s)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf ${
                      on ? "border-leaf bg-leaf text-white" : "border-line-strong text-transparent"
                    }`}
                  >
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <span className={`text-[16px] ${on ? "font-semibold text-ink" : "text-ink"}`}>
                    {t(`shots.${s}`)}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 border-t-2 border-dashed border-line-strong pt-5">
          {missing.length === 0 ? (
            <p className="font-semibold text-leaf">{t("allDone")}</p>
          ) : (
            <>
              <p className="text-ink">{t("missing")}</p>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btn.whatsapp} mt-4`}
                >
                  <WhatsAppIcon className="size-5" />
                  {t("ask")}
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
