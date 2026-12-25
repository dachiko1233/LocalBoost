import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CtaButtons } from "../cta-buttons";
import { HeroVideo } from "../hero-video";

export function Hero() {
  const t = useTranslations("hero");
  const locale = useLocale();
  const marquee = t.raw("marquee") as string[];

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
          <h1 className="h1 hero-title mt-6 lg:min-h-[3lh]">
            {t.rich("title", {
              accent: (chunks) => <span className="block">{chunks}</span>,
            })}
          </h1>
          <p className="mt-7 max-w-[540px] text-lg">{t("subtitle")}</p>

          <CtaButtons className="mt-9" />
          <p className="mt-5 pr-16 text-[14px] text-muted sm:pr-0">{t("micro")}</p>
        </div>

        {/* 30-second silent promo, one file per language. On short laptop screens the sign shrinks so
            its controls stay on the first screen. */}
        <div className="mx-auto mb-6 w-full max-w-[320px] lg:mr-5 lg:max-w-[clamp(280px,calc((100svh-310px)*0.5625),350px)] lg:justify-self-end">
          <HeroVideo
            src={`/videos/promo-${locale}.mp4`}
            poster={`/videos/promo-${locale}.jpg`}
            label={t("video.label")}
            playLabel={t("video.play")}
            pauseLabel={t("video.pause")}
            seekLabel={t("video.seek")}
          />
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
