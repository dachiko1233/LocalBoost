import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { checkoutTarget, plans } from "@/lib/pricing";
import { site } from "@/lib/site";

// "Get started" lands here and is redirected to the plan's Dodo checkout.
// The link is read from the environment on every click, not baked in at build time, so a
// checkout link added on Railway works without the page having been rebuilt with it.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ plan: string }> }) {
  const { plan: id } = await params;
  const asked = req.nextUrl.searchParams.get("locale") ?? "";
  const locale = (routing.locales as readonly string[]).includes(asked) ? asked : routing.defaultLocale;
  const plan = plans.find((p) => p.id === id);

  const target = plan ? checkoutTarget(plan, locale) : "";
  if (target) return NextResponse.redirect(new URL(target, site.url), 303);

  // No checkout configured for this plan: say so instead of silently opening a chat.
  console.warn(`checkout: no Dodo link for plan "${id}" (set DODO_CHECKOUT_${id.toUpperCase()})`);
  return NextResponse.redirect(new URL(`/${locale}/thanks?status=unavailable`, site.url), 303);
}
