import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { site } from "./lib/site";

// Next.js 16 "proxy" (formerly middleware).
// 1. Production: any host other than the canonical one (the *.up.railway.app domain, www., …)
//    gets a 301 to the same path and query on https://rankinglocal.co.
// 2. Page routes: next-intl locale detection and redirects ("/" -> "/en").
const intl = createMiddleware(routing);
const canonical = new URL(site.url);
// Pages only: not API proxying, admin, Next internals, or files with an extension.
const pageRoute = /^\/(?!api(?:\/|$)|admin(?:\/|$)|_next|_vercel)(?!.*\.[^/]*$).*$/;

// Railway's deploy healthcheck calls the container with this Host and needs a 2xx, not a redirect.
const exemptHosts = new Set(["healthcheck.railway.app"]);

function requestHost(req: NextRequest): string {
  const raw = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  return (raw.split(",")[0] ?? "").trim().toLowerCase();
}

export default function proxy(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    const host = requestHost(req);
    if (host && host !== canonical.host && !exemptHosts.has(host.split(":")[0] ?? host)) {
      const target = new URL(req.nextUrl.pathname + req.nextUrl.search, canonical.origin);
      return NextResponse.redirect(target, 301);
    }
  }
  return pageRoute.test(req.nextUrl.pathname) ? intl(req) : NextResponse.next();
}

export const config = {
  // Every request except build assets, so the host redirect also covers /api, /admin, sitemap.xml, …
  matcher: "/((?!_next/static|_next/image).*)",
};
