import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import { normalizeSiteUrl, productionSiteUrl } from "./src/lib/site";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Self-contained server bundle for a small Docker image.
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  // Read from disk by the blog and OG image code; keep them in the standalone bundle too.
  outputFileTracingIncludes: { "/**": ["./content/**/*", "./assets/fonts/*"] },
  // When API_PROXY_TARGET is set (production), the browser calls /api/v1 on this same origin and
  // Next forwards it to the backend. Same-origin keeps the admin session cookie first-party.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET?.replace(/\/$/, "");
    return target ? [{ source: "/api/v1/:path*", destination: `${target}/api/v1/:path*` }] : [];
  },
};

// NEXT_PUBLIC_SITE_URL is baked into every canonical/OG/sitemap URL at build time. A wrong value
// (e.g. the *.up.railway.app domain) silently tells Google the canonical site is elsewhere, so
// refuse to build production with anything but the real domain. The local docker-compose stack sets
// LOCAL_BUILD=1 so `make up` can build against localhost; Railway never sets it.
function assertProductionSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (normalizeSiteUrl(raw) !== productionSiteUrl) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be "${productionSiteUrl}" for a production build, got ${
        raw === undefined ? "nothing (unset)" : `"${raw}"`
      }. Set it on the frontend service (it is a build-time variable) and rebuild.`,
    );
  }
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD && process.env.LOCAL_BUILD !== "1") assertProductionSiteUrl();
  return withNextIntl(nextConfig);
}
