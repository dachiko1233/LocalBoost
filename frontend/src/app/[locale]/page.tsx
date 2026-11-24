import { setRequestLocale } from "next-intl/server";
import { About } from "@/components/sections/about";
import { BeforeAfter } from "@/components/sections/before-after";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Pricing } from "@/components/sections/pricing";
import { Problem } from "@/components/sections/problem";
import { Services } from "@/components/sections/services";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Problem />
      <Services />
      <About />
      <HowItWorks />
      <BeforeAfter />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
