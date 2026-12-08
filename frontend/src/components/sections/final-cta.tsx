import { useTranslations } from "next-intl";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { AuditForm } from "../audit-form";
import { WhatsAppIcon } from "../whatsapp-icon";

export function FinalCta() {
  const t = useTranslations("finalCta");
  const tc = useTranslations("common");
  const wa = whatsappHref(tc("whatsappMessage"));

  return (
    <section id="contact" className="pb-20 md:pb-28" aria-labelledby="contact-title">
      <div className="container-page">
        <div className="overflow-hidden rounded-[36px] bg-wheat text-ink">
          <div aria-hidden="true" className="awning" />
          <div className="px-6 pt-10 pb-14 sm:px-12 md:pb-20 lg:px-16">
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

            <div
              id="check"
              className="mt-14 grid gap-6 border-t-2 border-dashed border-ink/20 pt-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-12"
            >
              <div>
                <h3 className="text-[24px] leading-tight font-bold tracking-tight">
                  {t("checkTitle")}
                </h3>
                <p className="mt-2 text-ink">{t("checkBody")}</p>
              </div>
              <AuditForm id="cta" className="border-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
