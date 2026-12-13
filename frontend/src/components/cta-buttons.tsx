import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./whatsapp-icon";

/** The two first-screen actions: WhatsApp (or the contact form) and the free online check. */
export function CtaButtons({ className = "" }: { className?: string }) {
  const t = useTranslations("hero");
  const tc = useTranslations("common");
  const wa = whatsappHref(tc("whatsappMessage"));

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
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
  );
}
