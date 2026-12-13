# SEO Audit v2: rankinglocal.co

**Date:** 2026-12-13
**Business type:** Local Service. A service-area agency offering local SEO, Google Business Profile management and AI visibility, in Cyprus.
**SEO Health Score: 79 / 100**, up from 72 in v1.

v1 is kept for comparison in `../rankinglocal.co-audit-v1/`.

## 1. Executive verdict

The week-one fixes worked, and all of them are confirmed on the live site:
- **Speed:** mobile Lighthouse on the homepage rose from 68–79 to a median of 90, after font preloads fell from 24 to 5.
- **Technical:** the root redirect is now permanent for crawlers, and the security headers are in place.
- **Descriptions:** every homepage, city and industry description is 160 characters or fewer.
- **Schema:** it no longer conflicts, and the 27 city and industry pages have Service markup.
- **Buttons:** they now appear on the first screen at both laptop and mobile sizes.

The site is now technically strong. Technical scores 92, Performance 88 and Schema 86.

What's left is almost entirely about **proof and presence, not code**. There is still no off-site entity: no Google Business Profile, reviews or external profiles, and the site appears in 0 of 5 AI-grounding queries. The 27 city and industry pages are still thin (222–266 words), and there are no case studies or founder bio.

**Biggest lever now:**
1. Real proof on the site: an About page and one permissioned case study.
2. Off-site profiles: LinkedIn and Cyprus directories now, and a Google Business Profile when you're ready.
3. Expanding the city pages.

## 2. Coverage and data limitations

| Item | Value |
|---|---|
| Pages crawled | 48 (complete crawl, 0 errors) |
| Sitemap URLs | 45. The `/audit` pages are noindex and correctly excluded. |
| Re-run in v2 | Technical, content, schema, sitemap, performance (3 Lighthouse runs each, median), visual, agent-readiness, local |
| Carried over from v1 (same day) | Keyword/competitor research, search-experience analysis, backlinks, AI grounding test searches. These are off-site or search-results data, so the code changes couldn't affect them. |
| Unavailable | GSC, GA4, CrUX, PSI (HTTP 429 again), DataForSEO, Moz, Bing Webmaster |
| Notes | Pages were rendered without Chromium's sandbox, because Ubuntu blocks unprivileged user namespaces on this machine. Keyword volumes are unmeasured. |

## 3. Weighted score breakdown

| Category | Weight | v1 | v2 | Points | Change and takeaway |
|---|---|---|---|---|---|
| Technical SEO | 22 | 84 | **92** | 20.2 | The 308 and the security headers are live. Only Low items remain (CSP, Vary). |
| Content Quality | 23 | 58 | **60** | 13.8 | Unchanged at the core: thin templated pages and no proof. |
| On-Page SEO | 20 | 74 | **84** | 16.8 | Main descriptions are fixed. Legal pages and Greek blog titles are still long. |
| Schema | 10 | 72 | **86** | 8.6 | Publisher, founder and Service are all fixed. Logo, WebSite node and sameAs remain. |
| Performance (CWV) | 10 | 72 | **88** | 8.8 | Fonts went from 24 to 5. Lighthouse mobile median is 90, desktop 99. |
| AI Search Readiness | 10 | 66 | 66 | 6.6 | Unchanged: no off-site entity. |
| Images | 5 | 88 | 88 | 4.4 | Unchanged. |
| **Total** | 100 | **72** | **79.2** | | |

## 4. Before and after: the week-one fixes

| Fix | v1 | v2 (live) |
|---|---|---|
| Font preloads on /en | 24 | 5 |
| Lighthouse /en (mobile / desktop) | 68–79 / 89 | 90 / 99 (median of 3) |
| Lighthouse Limassol (mobile / desktop) | 89 / 83 | 96 / 100 |
| TTFB median, Limassol | 0.81–2.64 s | 0.38 s |
| `/` for crawlers | 307 temporary | 308 permanent |
| HSTS and security headers | none | 5 headers |
| Description length (home, city, industry) | 155–205 | 124–157 |
| Service schema on city and industry pages | 0 / 27 | 27 / 27 |
| Homepage buttons visible at 1366×768 | no (bottom at 811px) | yes |
| Buttons near the top of city pages | none | WhatsApp and free check |

## 5. Keywords, questions, competitors and gaps

These are carried over from v1. Full tables are in `findings/cluster.md` and `findings/sxo.md`. Search volumes are unmeasured.

The best openings are unchanged:
- Larnaca and Paphos local SEO
- "Google Maps ranking Cyprus"
- AI search visibility for Cyprus
- A pricing explainer comparing €39–149/mo against the €400–1,200/mo typical agency retainer
- Greek and Russian queries

Competitors (NXDPRO, SEO Agency Cyprus on Clutch) win on third-party proof, not on content.

## 6. AI and agent readiness

- **Crawler access:** every AI crawler is allowed. llms.txt is valid and the pages are server-rendered.
- **Agent readiness:** the agent-UX check scored 100 on /en, a city page and /en/audit, and the new buttons are labelled. The Lighthouse agentic score is unavailable because PSI returned 429.
- **Grounding check (WebSearch proxy, v1, 2026-12-13):** 0 of 5 queries returned the site. The recheck is due on 2027-01-12.
- **Off-site entity:** no external profiles and no `sameAs`. On-site facts are consistent.

## 7. Top copy-paste fixes

1. **`fixes/04-titles-and-descriptions.csv`:** 6 rows bring the last descriptions down to 160 characters or fewer: en/el/ru terms, el/ru privacy, and the Greek reviews post. Shorten the Greek blog titles (92–97 characters) as well.
2. **`fixes/01-organization-schema.jsonld`:** adds a WebSite node and a founder url/worksFor. Add a 512px PNG logo. Keep the live OfferCatalog when you merge.
3. **Translate the `/el/blog` H1** ("Blog" becomes Greek).
4. **Root redirect safeguard:** add `Vary: Accept-Language, Cookie` to the 307/308 responses in `proxy.ts`.
5. **`fixes/05-copy-and-offsite.md`:** About-page copy and profile setup (LinkedIn and directories first).

## 8. Category findings

### Technical (92)

**Fixed:**
- `/` returns 308 for crawlers and 307 to the visitor's language for browsers. That split is intentional, and caching was checked live with no mixing.
- HSTS, nosniff, X-Frame-Options, Referrer-Policy and Permissions-Policy are all present.

**Low:**
- No CSP. Start in Report-Only mode.
- No `Vary` header on the root redirect.
- Brotli isn't served for HTML.
- The TLS certificate covers the apex domain only. www redirects with a 301, so this is harmless.

### Content quality (60)

**High, unchanged:**
- The 27 city and industry pages are thin (222–266 words) and templated.
- No case studies or testimonials.
- No founder bio; `/en/about` returns 404, which is intentional.

**Medium:**
- Only 2 blog posts, about 400–486 words each.

### On-page (84)

**Fixed:**
- Home, city and industry descriptions are now 124–157 characters.

**Remaining:**
- **Medium:** 32+ pages lead with the same "google maps" wording, so they compete with each other for the same searches.
- **Low:**
  - The descriptions on 6 legal and blog pages are still long.
  - Greek blog titles run 92–97 characters.
  - The `/el/blog` H1 is still in English.

### Schema (86)

**Fixed:**
- The publisher type conflict.
- The founder and the author now share one ID.
- Service markup is on all 27 city and industry pages.

**Low:**
- SVG logo only.
- No WebSite node.
- No `sameAs`.

**Info:**
- The homepage FAQPage no longer gets a rich result (retired 2026-05-07). It's harmless.

### Performance (88; lab only)

**Fixed:**
- Fonts went from 24 preloads to 5.

**Remaining:**
- **Medium:** TTFB on /en has slow outliers on cache misses (0.86 s and 3.3 s; the median is 0.55 s).
- **Low:** a heavy RSC/JS payload (about 48 scripts) causes the 89–98 mobile variance.
- There is still no field data for LCP, INP or CLS.

### Images (88)

Unchanged. All images have alt text, and the city and industry pages have no images.

### AI search (66)

Unchanged. The site is technically open to AI tools, but nothing outside it confirms the business exists.

### Supplementary

- **Local (41, up from 38):** gained from the Service schema and the city-page buttons. GBP, reviews and citations are deferred.
- **Visual:** all 3 v1 issues are fixed. Two Low items remain:
  - "See pricing" sits just below the first screen on Limassol mobile.
  - The right half of the city-page hero is empty on desktop.
- **Backlinks:** carried over from v1 with insufficient data. Search Console and Bing Webmaster Tools would provide link data.
