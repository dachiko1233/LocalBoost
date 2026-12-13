import type { Metadata } from "next";
import { Commissioner, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";
import "../globals.css";

// Commissioner is a variable font: no `weight` list means one file per subset, not five.
// Not preloaded: it only renders Greek/Cyrillic glyphs (Poppins lacks them), and
// unicode-range makes the browser fetch those files only on pages that use them.
const commissioner = Commissioner({
  subsets: ["latin", "latin-ext", "greek", "cyrillic"],
  display: "swap",
  preload: false,
  variable: "--font-commissioner",
});

// Poppins has no Greek/Cyrillic glyphs; Commissioner covers EL/RU as fallback.
// Latin covers the site's copy (incl. é, €). Italic is only used in /admin (synthesized there).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal"],
  display: "swap",
  variable: "--font-poppins",
});

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  // Defaults only; every indexable page sets its own canonical, hreflang and OpenGraph via pageMetadata().
  return {
    metadataBase: new URL(site.url),
    title: { default: t("title"), template: `%s · ${site.name}` },
    description: t("description"),
    applicationName: site.name,
    openGraph: { siteName: site.name, type: "website" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    <html lang={locale} className={`${poppins.variable} ${commissioner.variable}`}>
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
