import { useLocale, useTranslations } from "next-intl";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { AuditForm } from "../audit-form";
import { PhoneVideo } from "../phone-video";
import { WhatsAppIcon } from "../whatsapp-icon";

export function FinalCta() {
  const t = useTranslations("finalCta");
  const locale = useLocale();
  const tc = useTranslations("common");
  const wa = whatsappHref(tc("whatsappMessage"));

  return (
    <section id="contact" className="pb-20 md:pb-28" aria-labelledby="contact-title">
      <div className="container-page">
        <div className="overflow-hidden rounded-[36px] bg-wheat text-ink">
          <div aria-hidden="true" className="awning" />
          <div className="px-6 pt-10 pb-14 sm:px-12 xl:px-16">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-16">
              <div>
                <h2 id="contact-title" className="h2 max-w-[760px]">
                  {t("title")}
                </h2>
                <p className="mt-5 max-w-[500px] text-lg text-ink">{t("subtitle")}</p>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${btn.whatsapp} mt-8`}
                  >
                    <WhatsAppIcon className="size-5" />
                    {t("whatsapp")}
                  </a>
                )}
                <div id="check" className="mt-10 border-t-2 border-dashed border-ink/20 pt-8">
                  <h3 className="text-[24px] leading-tight font-bold tracking-tight">
                    {t("checkTitle")}
                  </h3>
                  <p className="mt-2 mb-5 text-ink">{t("checkBody")}</p>
                  <AuditForm id="cta" className="border-transparent" />
                </div>
              </div>
              {wa && (
                <div className="mx-auto w-full max-w-[270px] sm:max-w-[300px]">
                  <PhoneVideo
                    src={`/videos/check-${locale}.mp4`}
                    poster={`/videos/check-${locale}.jpg`}
                    label={t("video.label")}
                    playLabel={t("video.play")}
                    pauseLabel={t("video.pause")}
                  />
                  <p className="mt-4 text-center text-sm text-ink">{t("video.note")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
