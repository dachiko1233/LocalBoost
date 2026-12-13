# Performance findings - rankinglocal.co (2026-12-13)

Tooling: local Lighthouse 13.8.0 (guarded wrapper, performance category only; the wrapper prints scores, not per-metric values), plus curl. No Google API key, so there is NO CrUX field data. Playwright was not available to this agent, so lab LCP, TBT and CLS values could not be extracted. They are not reported rather than estimated. The wrapper ran without a browser-sandbox warning on stderr (stderr empty).

## Lighthouse performance scores (lab, single runs)
| Page | Mobile | Desktop |
|---|---|---|
| /en | 68 (rerun: 79) | 89 |
| /en/cities/limassol | 89 | 83 |
Mobile homepage varies 11 points between runs. Treat it as about 70-80, and confirm with PSI or CrUX after a key is configured.

## CWV status
LCP, INP and CLS: unmeasured (no field data, no per-metric lab output). The mobile homepage score implies LCP/TBT pressure.

## Findings
1. **25 font preloads on /en (Medium-High).** There are 25 `<link rel=preload as=font>` woff2 tags in the head. Preloads compete with the CSS, JS and LCP element on mobile bandwidth. Preload only the 1-2 fonts used above the fold (latin, weight used by the H1/body). Drop the rest, and limit weights and subsets (check that the Greek/Cyrillic/latin-ext subsets are needed on the /en page).
2. **TTFB is variable and sometimes slow (Medium-High).**
   - /en: 0.58s TTFB.
   - /en/cities/limassol: 2.64s, then 0.81s, 1.20s and 1.16s on repeat requests.
   - Responses carry `cache-control: s-maxage=31536000` from railway-hikari (edge bcn1). The page is cacheable, but the cold or miss path is slow. The good threshold is 0.8s.
   - Check that pages are statically generated (ISR/SSG) and that the edge cache is warmed. Serve from a CDN such as Cloudflare in front of Railway.
3. **Large HTML payload (Medium).** The homepage HTML is about 178KB raw (about 29.5KB gzip) and has 48 `<script` tags (10 external chunks plus inline RSC flight data). Trim inline RSC payload and reduce client components to cut hydration cost and TBT on mobile (4x CPU throttle).
4. **HTML is not brotli-compressed (Low).** Requests with `Accept-Encoding: br` return uncompressed 178KB. gzip works. JS chunks are compressed. Enable br at the edge or CDN.
5. **Photo on the homepage (Low-Medium).** `/dachi.jpg` is served via next/image with `loading=lazy` (fine if below the fold). The `/_next/image?w=1080` response is 116KB. Check whether its `sizes` hint is accurate and use `quality` of about 60-70. Make sure the LCP element is not lazy-loaded; use `priority` only on the real hero image.
6. **Positives.** Static chunks are `immutable, max-age=1y`. gzip is on. The HTML is edge-cacheable. The city page is light (about 81KB HTML).

## Priority
1. Cut font preloads to 1-2, then re-run Lighthouse mobile.
2. Stabilise TTFB (warm cache, CDN).
3. Reduce JS and RSC payload on /en.
4. Enable brotli for HTML.
5. Configure a Google API key to get CrUX and PSI field data.

Score estimate: 72/100 (blend of lab runs, low confidence).
