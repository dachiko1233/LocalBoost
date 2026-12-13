# Technical SEO findings - rankinglocal.co

Score: 84/100

## Status
- crawlability: pass (robots allows all incl. AI bots, blocks /admin,/api/; sitemap valid)
- indexability: pass with notes (self canonicals, audit noindex, 48x200, no broken links/chains)
- security: partial (HTTPS TLS1.3 valid 87d; no HSTS/other headers)
- url_structure: pass (clean, locale-prefixed; 307 root)
- sitemap_parity: pass (45 URLs all crawled; only 3 noindex audit pages omitted)
- structured_data: pass (Organization/ProfessionalService+FAQPage home, BreadcrumbList inner)
- js_rendering: pass (SSR, content in HTML)
- mobile: pass (viewport present)
- hreflang: pass (reciprocal en/el/ru/x-default)

## Findings

### T1 [Medium] Root / returns 307 (temporary) to /en with NEXT_LOCALE cookie; http->https is 301 then 307 (2 hops)
- Evidence: curl -I https://rankinglocal.co/ -> 307 location /en; transport_check hops=2
- Recommendation: Return 301/308 for / -> /en, or serve a locale-neutral x-default at /. Merge http->https and locale hop where possible (next-intl localePrefix/redirect config or middleware NextResponse.redirect(url,308)).
- Effort: S | Surface: middleware / next.config redirects | Verify: curl -sI https://rankinglocal.co/ shows 308/301

### T2 [Medium] HSTS header missing
- Evidence: transport_check hsts-missing
- Recommendation: Add Strict-Transport-Security: max-age=31536000; includeSubDomains in next.config.js headers() (after confirming www covered).
- Effort: S | Surface: next.config headers() | Verify: curl -sI shows strict-transport-security

### T3 [Low] Missing nosniff, framing protection, CSP, Referrer-Policy, Permissions-Policy
- Evidence: transport_check findings (none of these headers present)
- Recommendation: Add X-Content-Type-Options: nosniff, frame-ancestors/X-Frame-Options: SAMEORIGIN, Referrer-Policy: strict-origin-when-cross-origin, Permissions-Policy; CSP report-only first.
- Effort: S | Surface: next.config headers() | Verify: transport_check.py shows no header findings

### T4 [Low] TLS cert SAN covers only rankinglocal.co, not www; www 301s to apex (works, but www HTTPS cert will warn if served directly by another edge)
- Evidence: transport_check covers_sibling=false; curl www -> 301 https://rankinglocal.co/ OK
- Recommendation: Currently functional; add www to cert if the platform allows to avoid browser warnings on direct www hits.
- Effort: S | Surface: hosting/DNS | Verify: openssl s_client -servername www.rankinglocal.co shows valid SAN

### T5 [Medium] /en/audit, /el/audit, /ru/audit have no canonical and no hreflang; they are noindex (OK) but share the homepage meta description and are linked in crawl while absent from sitemap
- Evidence: crawl: canonical None on 3 audit pages; <meta name=robots content=noindex>; duplicate descriptions with home
- Recommendation: Intentional noindex is fine. Give each its own description and add canonical to be consistent; keep out of sitemap.
- Effort: S | Surface: app/[locale]/audit metadata | Verify: page_checks on /en/audit shows unique description + canonical

### T6 [Medium] Homepage meta description 179 chars (truncation) in all locales (home descriptions duplicated also in audit pages)
- Evidence: page_checks meta-description-too-long
- Recommendation: Shorten to <=155 chars.
- Effort: S | Surface: locale message files / metadata | Verify: page_checks no meta-description-too-long

### T7 [Medium] Hero/author image (/dachi.jpg via next/image) is lazy-loaded, w=3840, lacks width/height (LCP/CLS risk)
- Evidence: page_checks first-image-lazy-loaded, images-missing-dimensions
- Recommendation: Set priority on above-the-fold next/image, supply width/height and sizes so the 3840w variant is not requested.
- Effort: S | Surface: frontend home/about component | Verify: page_checks clears both findings

### T8 [Low] City/industry pages are 215-260 words and blog index/audit pages 77-123 words (33 of 48 pages <300 words); risk of thin/templated content
- Evidence: crawl thin_pages_under_300w=33
- Recommendation: Expand city and industry pages with unique local detail (areas, pricing context, examples, FAQs) toward 500+ words.
- Effort: M | Surface: content: cities, industries | Verify: crawl word_count >=500 on city/industry

### T9 [Low] hreflang self-reference check flagged on '/' (crawl entry), but real pages /en,/el,/ru carry full reciprocal sets with x-default; sitemap hreflang also reciprocal (PASS). Only issue: homepage '/' is not self-referencing because it redirects
- Evidence: page_checks hreflang-missing-self on '/'; /ru/blog alternates reciprocal
- Recommendation: No action beyond T1; spot-checked /ru/blog reciprocal. Run seo-hreflang for full validation.
- Effort: S | Surface: n/a | Verify: re-run on /en

### T10 [Low] Homepage <head> has 68 direct children; 178KB HTML
- Evidence: page_checks wide-dom-node
- Recommendation: Low priority; reduce inline script/preload tags if possible.
- Effort: M | Surface: layout | Verify: page_checks
