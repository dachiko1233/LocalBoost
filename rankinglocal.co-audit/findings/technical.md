# Technical SEO findings v2 - rankinglocal.co

Score: 92/100 (v1: 84)

## Status
- crawlability: pass (robots allows all incl. AI bots; sitemap valid, 45 URLs; 48/48 pages 200, crawl complete)
- indexability: pass (self canonicals; /audit noindex intentional)
- security: pass (TLS1.3, cert valid 87d; HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy present; only CSP missing)
- url_structure: pass (/ -> 308 /en for crawlers; 307 with Accept-Language is intentional; http->https 301; www->apex 301)
- hreflang: pass (en/el/ru/x-default reciprocal, self-referencing on /en)
- structured_data: pass; js_rendering: pass (SSR); mobile: pass

## Fixed since v1
- T1 root redirect now 308 for crawlers (Googlebot UA verified); 307 only for Accept-Language browsers (intentional)
- T2 HSTS present (max-age=31536000, no includeSubDomains by design)
- T3 nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy present
- T6 homepage meta description now 148 chars (home fixed; see L8 for remaining legal pages)
- T9 hreflang self-ref flag on "/" is a crawl-entry artifact; /en canonical+hreflang set is valid

## Remaining
- L1 [Low] No CSP header. Rec: ship Content-Security-Policy-Report-Only, then enforce. Effort M. Surface next.config headers(). Verify transport_check no csp-missing.
- L2 [Low] /{en,el,ru}/audit: no canonical, home meta description duplicated (noindex so no ranking impact). Rec: unique description + self canonical. Effort S. Surface app/[locale]/audit metadata. Verify page_checks on /en/audit.
- L3 [Low] Author image (/dachi.jpg) loading=lazy, no width/height attrs, fill+sizes used; src is w=3840. Likely below the fold (not LCP) so CLS risk is low since container is sized. Rec: confirm LCP element; add sizes-correct srcset is already present. Effort S. Verify page_checks images-missing-dimensions.
- L4 [Low] 33 of 48 pages <300 words (city/industry 215-260; blog index/audit 77-123). Rec: expand city/industry to 500+ unique words. Effort M. Verify crawl word_count.
- L5 [Low] Cert SAN covers apex only (not www); www currently 301s fine. Rec: add www SAN. Effort S. Verify openssl s_client -servername www.
- L6 [Info] HSTS lacks includeSubDomains/preload (intentional); no preload eligibility.
- L7 [Info] Trailing-slash /en/ -> 308 /en (fine). 307 for browsers with Accept-Language: ensure Vary: Accept-Language/cookie so caches do not mix; Google crawls without it, gets 308.
- L8 [Low] 6 meta descriptions >160 chars: el/privacy 193, ru/privacy 177, ru/terms 176, en/terms 167, el/terms 166, el/blog/get-more-google-reviews 161. Rec: trim to <=155. Effort S. Surface locale message files. Verify page_checks meta-description-too-long.
