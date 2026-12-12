import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

type Props = {
  params: Promise<{ locale: string }>;
  // Dodo appends status (and subscription_id/payment_id, email) to the return URL;
  // our backend sends status=unavailable when it can't open a checkout.
  searchParams: Promise<{ status?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "thanks" });
  return { title: t("metaTitle"), robots: { index: false } };
}

const failed = new Set(["failed", "cancelled", "expired", "requires_payment_method"]);

export default async function ThanksPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { status = "" } = await searchParams;
  const t = await getTranslations("thanks");
  const kind = status === "unavailable" ? "unavailable" : failed.has(status) ? "failed" : "success";
  const wa = whatsappHref(t("whatsappMessage"));

  return (
    <>
      <div aria-hidden="true" className="awning" />
      <section className="container-page pt-14 pb-28 md:pt-20">
        <div className="mx-auto max-w-[640px] text-center">
          <h1 className="text-[clamp(32px,5vw,52px)] leading-[1.08] font-extrabold tracking-tight text-ink">
            {t(`${kind}.title`)}
          </h1>
          <p className="mt-6 text-lg">{t(`${kind}.body`)}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {kind !== "success" && wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}>
                <WhatsAppIcon className="size-5" />
                {t("whatsapp")}
              </a>
            )}
            <Link href={kind === "failed" ? "/#pricing" : "/"} className={btn.outline}>
              {kind === "failed" ? t("prices") : t("home")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
