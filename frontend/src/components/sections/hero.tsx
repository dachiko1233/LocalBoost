import { ArrowRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";

export function Hero() {
  const t = useTranslations("hero");
  const tc = useTranslations("common");
  const wa = whatsappHref(tc("whatsappMessage"));
  const marquee = t.raw("marquee") as string[];
  const log = t.raw("note.items") as string[];

  return (
    <section className="relative overflow-x-clip bg-surface">
      {/* shop awning hanging from the header */}
      <div aria-hidden="true" className="awning" />

      <div className="container-page grid items-center gap-14 pt-12 pb-20 md:pt-16 md:pb-24 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12">
        <div>
          <p className="flex items-start gap-2 text-[15px] font-medium text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden />
            {t("badge")}
          </p>
          <h1 className="h1 mt-6 lg:min-h-[3lh]">
            {t.rich("title", {
              accent: (chunks) => <span className="block">{chunks}</span>,
            })}
          </h1>
          <p className="mt-7 max-w-[540px] text-lg">{t("subtitle")}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}>
                <WhatsAppIcon className="size-5" />
                {t("ctaPrimary")}
              </a>
            ) : (
              <Link href="/#contact" className={btn.primary}>
                {t("ctaPrimary")}
              </Link>
            )}
            <Link href="/audit" className={`${btn.outline} group`}>
              {t("ctaSecondary")}
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
          <p className="mt-5 text-[14px] text-muted">{t("micro")}</p>
        </div>

        {/* A month's work as a shop receipt — people do the work, not software. */}
        <div className="relative mx-auto w-full max-w-[420px] lg:mx-0 lg:justify-self-end">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-5 -rotate-2 rounded-[36px] bg-wheat sm:translate-x-5 sm:translate-y-6 sm:-rotate-3"
          />
          <figure className="relative rotate-1 sm:rotate-2">
            <div className="receipt-edge bg-surface px-7 pt-7 pb-12 text-ink shadow-[0_30px_50px_-28px_rgb(28_26_23/0.45)] ring-1 ring-line">
              <p className="mb-5 inline-flex rounded-full bg-wheat px-3 py-1 text-[13px] font-semibold text-ink-deep">
                {t("note.example")}
              </p>
              <p className="text-[14px] text-muted">{t("note.label")}</p>
              <p className="mt-0.5 text-[22px] leading-tight font-bold">{t("note.business")}</p>
              <ul className="mt-5 border-t-2 border-dashed border-line-strong pt-2">
                {log.map((item) => (
                  <li key={item} className="flex items-start gap-3 py-2 text-[15px] leading-snug">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-leaf text-[11px] font-bold text-white"
                    >
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <figcaption className="mt-4 border-t-2 border-dashed border-line-strong pt-4 text-[17px] font-semibold text-leaf">
                {t("note.sign")}
              </figcaption>
            </div>
          </figure>
        </div>
      </div>

      {/* Moving strip of business types and towns. The first list is real text; the second copy only
          closes the loop of the animation, so its words come from CSS (data-label → ::before) and
          crawlers, text extractors and screen readers see each item once. */}
      <div className="overflow-hidden bg-forest py-5">
        <div className="marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              className="flex shrink-0 items-center"
              {...(copy === 1 ? { "aria-hidden": true, role: "presentation" } : {})}
            >
              {marquee.map((item) => (
                <li
                  key={item}
                  className="flex items-center text-[24px] font-semibold whitespace-nowrap text-wheat md:text-[30px]"
                >
                  {copy === 0 ? (
                    <span className="px-7">{item}</span>
                  ) : (
                    <span className="px-7 before:content-[attr(data-label)]" data-label={item} />
                  )}
                  <MapPin className="size-5 text-clay-light" aria-hidden />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
