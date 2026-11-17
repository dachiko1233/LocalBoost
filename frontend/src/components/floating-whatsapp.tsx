import { useTranslations } from "next-intl";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./whatsapp-icon";

/** Fixed bottom-right WhatsApp button. Hidden when NEXT_PUBLIC_WHATSAPP_NUMBER is empty. */
export function FloatingWhatsApp() {
  const t = useTranslations("common");
  const href = whatsappHref(t("whatsappMessage"));
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappLabel")}
      className="fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-[0_12px_28px_-10px_rgba(30,138,76,0.7)] transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
