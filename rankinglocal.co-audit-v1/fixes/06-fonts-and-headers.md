# 06 — Font preloads, root redirect, security headers

Local source edits only. Nothing here has been applied or deployed.

## A. Font preloads (24 → about 10). File: `frontend/src/app/[locale]/layout.tsx`

The live homepage HTML has 24 `<link rel="preload" as="font">` tags.
The code uses weights 400–800 and `italic` in two places.

```ts
const commissioner = Commissioner({
  subsets: ["latin", "latin-ext", "greek", "cyrillic"],
  // Commissioner is a variable font: drop `weight` so each subset is ONE file, not five
  display: "swap",
  preload: false, // fallback family; unicode-range loads Greek/Cyrillic only on el/ru pages
  variable: "--font-commissioner",
});

const poppins = Poppins({
  subsets: ["latin"],            // latin-ext is rarely needed for EN copy; keep if you use ő/ł etc.
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal"],             // the 2 `italic` usages fall back to synthesized italic; or keep "italic" and preload: false
  display: "swap",
  variable: "--font-poppins",
});
```

Before you deploy, check:
- Count the font preloads: `curl -s https://rankinglocal.co/en | grep -o 'as="font"' | wc -l`. Aim for 6 or fewer.
- Run mobile Lighthouse on /en three times and take the median. Aim for 85 or more.
- Look at /el and /ru: Greek and Cyrillic text should still use Commissioner, not a system font.

## B. Permanent root redirect. File: `frontend/src/proxy.ts`, next-intl middleware

The root `/` currently returns 307 to `/en`. Choose one option:
1. Keep locale detection, but return 308 when the request has no `NEXT_LOCALE` cookie and no Accept-Language header, as crawlers do.
2. Simpler: add a `redirects()` entry in next.config: `{ source: "/", destination: "/en", permanent: true }`.
   This drops automatic language detection for `/`. The language switcher still works.

## C. Security headers. File: `frontend/next.config.ts`

```ts
async headers() {
  return [{
    source: "/:path*",
    headers: [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }];
},
```

To verify: `curl -sI https://rankinglocal.co/en | grep -iE 'strict-transport|nosniff|referrer'`
