"use client";

import { useLocale, useTranslations } from "next-intl";
import { Fragment, type MouseEvent } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const labels = { en: "EN", el: "ΕΛ", ru: "РУ" } as const;

export function LanguageSwitch({ large = false }: { large?: boolean }) {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  // Stay on the same page: keep the query string, hash and scroll position.
  function switchTo(e: MouseEvent<HTMLAnchorElement>, locale: Locale) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (locale === current) return;
    const { search, hash } = window.location;
    router.replace(`${pathname}${search}${hash}`, { locale, scroll: false });
  }

  return (
    <nav aria-label={t("language")} className="flex shrink-0 items-center">
      {routing.locales.map((locale, i) => {
        const active = locale === current;
        return (
          <Fragment key={locale}>
            {i > 0 && (
              <span aria-hidden="true" className="text-line-strong">
                /
              </span>
            )}
            <Link
              href={pathname}
              locale={locale}
              scroll={false}
              onClick={(e) => switchTo(e, locale)}
              aria-current={active ? "true" : undefined}
              lang={locale}
              className={`inline-flex items-center justify-center whitespace-nowrap underline-offset-[6px] transition-colors ${
                large ? "h-12 min-w-12 text-base" : "h-10 min-w-10 text-[14px]"
              } ${
                active
                  ? "font-bold text-ink underline decoration-leaf decoration-2"
                  : "font-medium text-muted hover:text-ink"
              }`}
            >
              {labels[locale]}
            </Link>
          </Fragment>
        );
      })}
    </nav>
  );
}
