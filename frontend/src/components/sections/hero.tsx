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
    <section className="relative overflow-hidden bg-forest text-white">
      {/* soft light from the top-right, like late sun */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-64 -right-48 size-[720px] rounded-full bg-wheat/15 blur-3xl"
      />

      <div className="container-page relative grid items-center gap-14 pt-14 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        <div>
          <p className="flex items-start gap-2 text-[15px] font-semibold text-wheat">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("badge")}
          </p>
          <h1 className="h1 mt-6 text-white! xl:text-[84px]">
            {t.rich("title", {
              accent: (chunks) => <em className="font-medium text-wheat italic">{chunks}</em>,
            })}
          </h1>
          <p className="mt-6 max-w-[560px] text-lg text-white/80">{t("subtitle")}</p>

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
            <Link
              href="/audit"
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:border-white/60"
            >
              {t("ctaSecondary")}
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
          <p className="mt-5 text-[14px] font-medium text-white/70">{t("micro")}</p>
        </div>

        {/* A month's work, written down — shows that people do the work, not software. */}
        <figure className="relative mx-auto w-full max-w-[400px] rotate-[1.5deg] lg:mx-0 lg:justify-self-end">
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 -rotate-2 bg-wheat/70"
          />
          <div className="bg-paper px-7 pt-9 pb-7 text-ink shadow-[0_24px_48px_-20px_rgb(0_0_0/0.55)]">
            <p className="text-[13px] font-semibold tracking-wide text-muted uppercase">
              {t("note.label")}
            </p>
            <p className="mt-1 font-display text-[24px] leading-tight font-semibold">
              {t("note.business")}
            </p>
            <ul className="mt-5 grid gap-0 border-t border-line">
              {log.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-b border-line py-2.5 text-[15px] text-ink"
                >
                  <span aria-hidden="true" className="font-display text-[18px] leading-6 text-leaf">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <figcaption className="mt-5 flex items-end justify-between gap-4">
              <span className="font-display text-[22px] text-leaf italic">{t("note.sign")}</span>
              <span className="text-[12px] text-muted">{t("note.disclaimer")}</span>
            </figcaption>
          </div>
        </figure>
      </div>

      {/* moving strip of business types and towns */}
      <div aria-hidden="true" className="relative border-t border-white/10 py-5">
        <div className="marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {marquee.map((item) => (
                <li
                  key={item}
                  className="flex items-center font-display text-[26px] whitespace-nowrap text-white/70 italic md:text-[32px]"
                >
                  <span className="px-7">{item}</span>
                  <span className="size-1.5 rounded-full bg-wheat" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
