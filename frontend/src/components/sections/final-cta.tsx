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
    <section id="contact" className="py-20 md:py-28" aria-labelledby="contact-title">
      <div className="container-page">
        <div className="rounded-[24px] bg-forest px-6 py-14 text-white sm:px-12 md:py-20 lg:px-16">
          <div>
            <h2 id="contact-title" className="h2 max-w-[720px] text-white!">
              {t("title")}
            </h2>
            <p className="mt-5 max-w-[480px] text-lg text-white/80">{t("subtitle")}</p>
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
          </div>

          <div
            id="check"
            className="mt-14 grid gap-6 border-t border-white/15 pt-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-12"
          >
            <div>
              <h3 className="font-display text-[24px] leading-tight font-semibold text-white!">
                {t("checkTitle")}
              </h3>
              <p className="mt-2 text-white/75">{t("checkBody")}</p>
            </div>
            <AuditForm id="cta" className="border-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
