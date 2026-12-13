# Sitemap findings: rankinglocal.co (score 78/100)

Sitemap: https://rankinglocal.co/sitemap.xml (declared in robots.txt, 200, valid urlset, 22 KB, 45 URLs, 0 duplicates, 0 invalid locs, 0 cross-host). Common alternate paths 404 (fine).

## Checks
- PASS XML validity, size limits, host consistency, no duplicates.
- PASS hreflang xhtml:link alternates: all 45 URLs carry en/el/ru + x-default (en), self-referencing and reciprocal. Locs match crawl canonicals.
- PASS locale homepages: /en, /el, /ru listed and 200 with self canonicals. `/` returns 307 to /en (not in sitemap, correct). x-default points to /en, while `/` is the real entry; acceptable.
- PARTIAL parity: crawl 48 pages vs sitemap 45. In crawl but not sitemap: `/` (307 to /en, fine) and /en/audit, /el/audit, /ru/audit (200, thin 77-82 words, no canonical tag, shared meta description with homepage). In sitemap but not crawled by URL: /en (crawled as final URL of `/`). No non-200 sitemap URLs in crawl (all 200).
- WARN lastmod: only 6 of 45 URLs have lastmod (the 6 blog posts; 2026-12-10 / 2026-12-11, plausible). 39 URLs have none. Not boilerplate-identical, but coverage is poor.
- INFO priority present on all 45 URLs (0.2-1.0). Google ignores it; removable. No changefreq.
- Not verified: noindex status of sitemap URLs (crawl reports no issue); audit pages' indexability.

## Location page quality gate
- Cities: 4 x 3 locales = 12 pages. Industries: 5 x 3 = 15 pages. Total 27 programmatic pages: below the 30 warning threshold and far below the 50 hard stop. No gate triggered.
- BUT all 27 are flagged thin in the crawl (<300 words): cities 216-247 words, industries similarly under 300. Uniqueness is unverified; risk is the doorway pattern (template with city/industry swapped). Cities are real service areas and the business is genuine, so risk is moderate. Sitemap would hit the 30 warning if one more city or industry is added in 3 locales (the next addition crosses 30).
- Recommendation: add city-specific content (local competitors, neighbourhoods, real examples, local stats), target 60%+ unique text and 400+ words, before expanding. Keep Greek/Russian as genuine translations, not machine templates.

## Fixes
1. Add lastmod (real content-change dates) to all URLs, or drop it everywhere.
2. Decide on /audit: if indexable, add canonical and include in sitemap with hreflang, and give distinct descriptions; if a utility page, noindex it.
3. Optional: remove priority tags.
4. Expand thin city/industry pages.
