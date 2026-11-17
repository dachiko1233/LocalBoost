"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";

export function FinalCta() {
  const t = useTranslations("finalCta");
  const tc = useTranslations("common");
  const router = useRouter();
  const wa = whatsappHref(tc("whatsappMessage"));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const q = String(data.get("q") ?? "").trim();
    const city = String(data.get("city") ?? "").trim();
    if (!q) return;
    router.push({ pathname: "/audit", query: { q, city } });
  }

  const input =
    "min-h-12 w-full rounded-full border border-white/20 bg-white px-5 text-[15px] text-ink placeholder:text-muted";

  return (
    <section id="check" className="bg-ink py-16 text-white md:py-24" aria-labelledby="check-title">
      <div className="container-page text-center">
        <h2 id="check-title" className="h2 text-white!">
          {t("title")} <span className="text-terracotta-light">{t("subtitle")}</span>
        </h2>

        <form
          onSubmit={onSubmit}
          className="mx-auto mt-10 grid max-w-[760px] gap-3 rounded-[24px] bg-white/[0.06] p-3 sm:grid-cols-[1.3fr_1fr_auto]"
        >
          <label className="sr-only" htmlFor="cta-q">
            {t("businessLabel")}
          </label>
          <input
            id="cta-q"
            name="q"
            required
            autoComplete="organization"
            placeholder={t("businessPlaceholder")}
            className={input}
          />
          <label className="sr-only" htmlFor="cta-city">
            {t("cityLabel")}
          </label>
          <input
            id="cta-city"
            name="city"
            autoComplete="address-level2"
            placeholder={t("cityPlaceholder")}
            className={input}
          />
          <button type="submit" className={btn.primary}>
            <Search className="size-4" aria-hidden />
            {t("submit")}
          </button>
        </form>

        {wa && (
          <p className="mt-6 text-white/75">
            {t("or")}{" "}
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-white underline underline-offset-4"
            >
              <WhatsAppIcon className="size-4" />
              {t("whatsapp")}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
