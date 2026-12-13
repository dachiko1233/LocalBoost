# Sitemap findings v2: rankinglocal.co (score 84/100, v1 78)

Sitemap https://rankinglocal.co/sitemap.xml: declared in robots.txt, 200, valid urlset, ~22 KB, 45 URLs, 45 unique, 0 invalid. Alternate paths 404 (fine). Crawl: 48 pages, all 200, 0 redirect chains, 0 broken links, 0 orphans, 0 uncrawled sitemap URLs.

## Checks
- PASS XML validity, size, host consistency, duplicates.
- PASS hreflang: 45 URLs with en/el/ru + x-default (180 alternate links), reciprocal.
- PASS parity: crawl-only URLs are `/` (307 to /en), and /en|/el|/ru/audit, which are intentionally noindex. Their absence is correct. /en is in the sitemap and is the redirect target of `/`.
- PASS no non-200 URLs in sitemap.
- WARN lastmod: 6 of 45 URLs (blog posts only, 2026-12-10/11). 39 have none.
- INFO priority on all 45 URLs; ignored by Google, removable.

## Location quality gate
27 programmatic pages (4 cities + 5 industries, x3 locales): under the 30 warning. All are flagged thin (<300 words) by the crawl. Doorway risk is moderate. One more city or industry in 3 locales would cross 30, so add 60%+ unique content before expanding.

## Fixes
1. Add real lastmod to all URLs, or drop it.
2. Remove priority.
3. Expand thin city/industry pages.

## Fixed since v1
- /audit pages: now intentionally noindex, so the sitemap/crawl mismatch is resolved.
