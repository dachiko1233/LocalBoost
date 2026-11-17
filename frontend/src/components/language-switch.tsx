"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels = { en: "EN", el: "ΕΛ", ru: "РУ" } as const;

export function LanguageSwitch() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="inline-flex rounded-full bg-sand-2 p-1">
      {routing.locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            aria-current={active ? "true" : undefined}
            lang={locale}
            className={`grid min-h-9 min-w-11 place-items-center rounded-full px-2.5 text-[13px] font-bold transition-colors ${
              active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {labels[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
