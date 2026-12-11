import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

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

export default withNextIntl(nextConfig);
