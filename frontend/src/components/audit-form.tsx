"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

/** Search-bar style form that starts the free audit. Used in the hero and the final CTA. */
export function AuditForm({
  id,
  className = "",
  defaults,
}: {
  id: string;
  className?: string;
  defaults?: { q?: string; city?: string };
}) {
  const t = useTranslations("finalCta");
  const router = useRouter();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const q = String(data.get("q") ?? "").trim();
    const city = String(data.get("city") ?? "").trim();
    if (!q) return;
    router.push({ pathname: "/audit", query: { q, city } });
  }

  const field =
    "flex min-w-0 flex-col justify-center rounded-[20px] px-5 py-2.5 transition-colors focus-within:bg-paper sm:rounded-full";
  const label = "text-[12px] font-semibold text-muted";
  const input =
    "w-full min-w-0 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/80";

  return (
    <form
      onSubmit={onSubmit}
      className={`grid gap-1 rounded-[28px] border border-line bg-surface p-2 shadow-[var(--shadow-soft)] sm:grid-cols-[1.35fr_1fr_auto] sm:items-center sm:rounded-full ${className}`}
    >
      <div className={field}>
        <label htmlFor={`${id}-q`} className={label}>
          {t("businessLabel")}
        </label>
        <input
          id={`${id}-q`}
          name="q"
          required
          autoComplete="organization"
          defaultValue={defaults?.q}
          placeholder={t("businessPlaceholder")}
          className={input}
        />
      </div>
      <div
        className={`${field} sm:relative sm:before:absolute sm:before:inset-y-3 sm:before:left-0 sm:before:w-px sm:before:bg-line`}
      >
        <label htmlFor={`${id}-city`} className={label}>
          {t("cityLabel")}
        </label>
        <input
          id={`${id}-city`}
          name="city"
          autoComplete="address-level2"
          defaultValue={defaults?.city}
          placeholder={t("cityPlaceholder")}
          className={input}
        />
      </div>
      <button
        type="submit"
        className="group inline-flex h-14 cursor-pointer items-center justify-center gap-2 rounded-[20px] bg-leaf px-7 text-[15px] font-semibold whitespace-nowrap text-white transition-[background-color,transform] duration-200 hover:bg-leaf-dark active:scale-[0.98] sm:rounded-full"
      >
        {t("submit")}
        <ArrowRight
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden
        />
      </button>
    </form>
  );
}
