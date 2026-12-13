# SEO Audit: rankinglocal.co

**Date:** 2026-12-13
**Business type:** Local Service. A service-area agency offering local SEO, Google Business Profile management and AI visibility to small businesses in Cyprus.
**SEO Health Score: 72 / 100**

## 1. Executive verdict

The technical side is solid. All 48 pages are crawlable and server-rendered, hreflang and canonicals are correct, and every AI crawler is allowed. Nothing blocks indexing.

The site still won't rank or get cited, because Google and AI assistants can't confirm the business exists. There is no linked Google Business Profile, no reviews, no external profiles and no founder bio. The site was absent from all 5 AI-grounding test queries. On top of that, the 27 city and industry pages are thin (215–260 words) and about half their wording is shared between pages.

**Biggest lever:** build the off-site entity. That means a Google Business Profile set up as a service-area business, LinkedIn, and Cyprus directories, all with identical details and linked back with `sameAs`. Add real proof alongside it: a case study and genuine reviews. For a business that sells Google Maps visibility, this is also its strongest sales argument.

**Top 3 blockers:**
1. The entity is invisible off-site: no GBP, no reviews, no `sameAs`, 0 of 5 grounding queries.
2. The 27 programmatic pages are thin and templated, which carries a doorway-page risk.
3. There's no proof of experience: no case studies, no testimonials, and no About page (`/en/about` returns 404).

## 2. Coverage and data limitations

| Item | Value |
|---|---|
| Pages crawled | 48 (complete crawl, 0 errors) |
| HTML pages | 48 |
| Sitemap URLs | 45. The 3 `/audit` pages are noindex and correctly left out. |
| Tools used | render_page, crawl_site, sitemap_discovery, transport_check, page_checks, content_quality, local Lighthouse (lab), Playwright screenshots, WebSearch |
| Unavailable | GSC, GA4, CrUX, PSI (HTTP 429 quota error), DataForSEO, Moz, Bing Webmaster, Common Crawl graph (download timed out) |
| Notes | Pages were rendered without Chromium's sandbox, because Ubuntu blocks unprivileged user namespaces on this machine. Greek and Russian copy was judged from metadata only. Keyword volumes and rankings are unmeasured. |

## 3. Weighted score breakdown

| Category | Weight | Score | Points | Takeaway |
|---|---|---|---|---|
| Technical SEO | 22 | 84 | 18.5 | Clean overall. The `/` redirect is a temporary 307, and HSTS is missing. |
| Content Quality | 23 | 58 | 13.3 | Thin templated city and industry pages, and no proof. |
| On-Page SEO | 20 | 74 | 14.8 | Meta descriptions run 174–205 characters, and "google maps" is targeted by 32+ pages. |
| Schema | 10 | 72 | 7.2 | Valid markup. The publisher @id conflicts, and city and industry pages have no Service schema. |
| Performance (CWV) | 10 | 72 | 7.2 | 24 font preloads. Mobile Lighthouse scored 68–79. |
| AI Search Readiness | 10 | 66 | 6.6 | Fully open to AI crawlers, but the brand isn't visible off-site. |
| Images | 5 | 88 | 4.4 | 3 images, all with alt text. City and industry pages have no images. |
| **Total** | 100 | | **72.0** | |

## 4. Keyword opportunities and questions

The data source is WebSearch, as a zero-paid-tool fallback. Volume, difficulty and position are unmeasured; difficulty and opportunity are inferred from what the search results look like. The full table of 24 rows is in `findings/cluster.md`.

| Keyword | Intent | Est. difficulty | Opportunity | Action |
|---|---|---|---|---|
| local SEO agency Limassol | Commercial | Medium | High | Strengthen /en/cities/limassol with proof, FAQ and Service schema |
| local SEO Larnaca / Paphos | Commercial | Low–Med | High | Expand both city pages to 600+ unique words |
| Google Business Profile optimisation Cyprus | Commercial | Medium | High | New GBP service or guide page |
| Google Maps ranking Cyprus | Info/Commercial | Medium | High | Cyprus-specific ranking guide (pillar) |
| how to rank on Google Maps restaurant Cyprus | Informational | Low–Med | High | Expand the restaurants page, plus a blog article |
| AI search visibility local business Cyprus | Commercial | Low | High | Own this niche: service page plus the audit call-to-action |
| get recommended by ChatGPT local business | Informational | Medium | High | Refresh the existing post with Cyprus tests |
| SEO cost Cyprus small business | Commercial | Medium | High | Pricing explainer: €39–149/mo vs the €400–1,200/mo typical retainer |
| affordable local SEO Cyprus | Comm/Trans | Medium | High | Plan comparison page |
| τοπικό SEO Κύπρος | Commercial | Medium | High | Greek-native copy on the /el home and city pages |
| продвижение бизнеса Кипр Google Карты | Commercial | Low–Med | High | Optimise the /ru pages (the Russian-language gap) |
| SEO Лимассол | Commercial | Low–Med | High | Expand /ru/cities/limassol |
| local SEO Cyprus | Commercial | High | Medium | Pillar page; search results are dominated by directories |

**Questions.** Google's live "People also ask" box isn't visible through WebSearch, so these were mined from other sources instead.

| Question | Answered on site? | Target |
|---|---|---|
| How much does SEO cost for a small business in Cyprus? | Partly (homepage pricing) | New article |
| How do I rank higher on Google Maps in Limassol? | Partly | /en/cities/limassol |
| How long does local SEO take to work? | No (only a short FAQ line) | New article / FAQ |
| Which Cyprus directories should my business be listed in? | No | New guide |
| Do I need Greek and English Google Business Profile listings? | No | New article |
| How do I check if ChatGPT recommends my business? | Partly (/audit) | /en/audit and a blog article |
| How do I get more Google reviews without breaking the rules? | Yes | Existing post |
| How does ChatGPT decide which local business to recommend? | Yes | Existing post |

## 5. Competitor snapshot and content gaps

Competitors were taken from search snippets only; their pages were not fetched.

| Dimension | RankingLocal | NXDPRO (Limassol) | SEO Agency Cyprus (Clutch) |
|---|---|---|---|
| Price signal | €39–149/mo, shown publicly | From €750 one-off | $189–599 packages |
| Third-party proof | None | GBP | Clutch and Trustpilot |
| Languages | EN/EL/RU | EN/EL | EN |
| AI-search offer | Yes, a core feature | No | No |

**Gap matrix (top items):**

| Gap | Priority | Format |
|---|---|---|
| Pricing vs typical Cyprus agency retainers | High | Comparison article and pricing table |
| Third-party proof (case studies, reviews, profiles) | High | Case study, GBP |
| Thin city and industry pages | High | 500–600+ unique words, local FAQ, Service schema |
| Native Greek and Russian queries | High | Native-written pages and posts |
| AI search visibility for Cyprus | High | Pillar guide tied to the free audit |
| Cyprus directories guide; review QR and reply templates | Medium | How-to articles |

**Suggested content structure (hub and spoke):** one pillar page, "Getting found on Google Maps and AI search in Cyprus". Under it, four clusters of supporting articles: Maps/GBP, Reviews, AI search, and Cost & choosing help. The 2 existing posts fit into the Reviews and AI clusters.

## 6. AI and agent readiness, grounding check, off-site entity

**Crawler access.** AI search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot), training bots (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot) and user-triggered bots are all allowed. Only `/admin` and `/api/` are disallowed.

**llms.txt** is present and well formed. It has no founder, contact or about link.

**Agent readiness.** Pages are server-rendered, and the audit form has every control labelled. The Lighthouse agentic-browsing score is unavailable because PSI returned 429. No hidden AI-directed text was found.

**Search and entity grounding check (WebSearch proxy).** Tested 2026-12-13; recheck on 2027-01-12. This is a directional snapshot only.

| Query | Type | Appeared | Domain cited |
|---|---|---|---|
| RankingLocal Cyprus local SEO | Brand | No | No |
| Dachi Maisashvili RankingLocal | Brand | No (unrelated namesakes returned) | No |
| Google Maps optimization for restaurants in Limassol | Use case | No | No |
| local SEO agency Cyprus Google Business Profile small business | Category | No | No |
| how to get my business recommended by ChatGPT in Cyprus | Use case | No | No |

**Off-site entity consistency.** No external profiles were found, and the schema has 0 `sameAs` entries. On-site facts are fully consistent: prices, phone, 4 cities, 5 industries and languages match across pages, schema and llms.txt.

## 7. Top copy-paste fixes

Full files are in `fixes/`. They have not been applied or deployed.

1. **Fonts** (`fixes/06-fonts-and-headers.md` §A): drop `weight` from Commissioner (it's a variable font), set `preload: false` on it, and limit Poppins to the latin subset in the normal style. This takes the 24 preloads down to about 5–10.
2. **Security headers and a permanent root redirect** (§B–C): add HSTS, nosniff, Referrer-Policy and Permissions-Policy in `next.config.ts` `headers()`. Return 308 for `/`.
3. **Meta descriptions** (`fixes/04-titles-and-descriptions.csv`). Example for the homepage: *"Done-for-you Google Maps, reviews and AI visibility for cafés, restaurants, salons, clinics and shops in Cyprus. Plans from €39/month."*
4. **Schema** (`fixes/01`, `fixes/02`): set the Article publisher to `{"@id":"https://rankinglocal.co/#business"}`, and add `Service` with `provider` @id and `areaServed` to each city and industry page.
5. **Off-site setup** (`fixes/05-copy-and-offsite.md`): GBP as a service-area business with 4 service areas, plus LinkedIn and Cyprus directories, all using the exact name "RankingLocal" and phone +357 95 195018.

## 8. Category findings

### Technical SEO (84)

**Works:**
- All pages return 200 and there are no broken links.
- The sitemap is valid, has reciprocal hreflang, and every URL in it was crawled.
- Canonicals are self-referencing.
- TLS 1.3, and `www` redirects with a 301 to the bare domain.
- The `/audit` pages are correctly noindex. Two specialist agents reported them as missing a canonical and reusing the homepage description; I checked, and both are irrelevant on a noindex page.

**Issues:**
- **Medium:** `/` redirects to `/en` with a 307 (temporary) instead of a permanent redirect.
- **Medium:** no HSTS header.
- **Low:** other security headers are missing.
- **Low:** HTML is served uncompressed when the client asks for brotli only. gzip works, so real browsers are barely affected.

### Content quality (58)

**E-E-A-T:** Experience 40, Expertise 50, Authoritativeness 25, Trust 68.

- **High:** the city and industry pages share about half their wording (trigram overlap 0.50–0.54). Only the intro, sample searches and district names differ.
- **High:** no proof of results. The only examples are marked "Illustrative — not a real client".
- **High:** no founder bio and no external profiles. `/en/about` returns 404, which is intentional for now.
- **Medium:** only 2 blog posts, about 450 words each.
- **Low:** the copy says "we" while promising you deal with one person.

### On-page SEO (74)

- **Medium:** descriptions are too long (homepage 179 characters, city pages 174–205).
- **Medium:** 32+ pages target "google maps", so they compete with each other for the same searches.
- **Low:** the `/el/blog` H1 still reads "Blog" in English.

### Schema (72)

- **Medium:** the Article publisher @id conflicts with the homepage entity.
- **Medium:** city and industry pages have no Service schema.
- **Low:** no `sameAs`, no WebSite node, and the logo is an SVG.
- **Info:** the homepage has FAQPage markup. Google retired FAQ rich results on 2026-05-07; the markup is harmless and needs no action.

### Performance (72; lab only, low confidence)

| Page | Mobile Lighthouse | Desktop Lighthouse |
|---|---|---|
| /en | 68 (79 on a rerun) | 89 |
| /en/cities/limassol | 89 | 83 |

- **High:** 24 font preloads, confirmed in `layout.tsx`.
- **Medium:** TTFB ranged from 0.58 to 2.64 s, slow on cache misses.
- LCP, INP and CLS were not measured, because there's no field data.

### Images (88)

- 3 images, all with alt text, served through next/image with srcset.
- **Low:** the founder photo is lazy-loaded at about 116 KB. That's fine as long as it stays below the fold.
- **Low:** the 27 programmatic pages have no images.

### AI search readiness (66)

- GEO score 62; citability 56.
- **High:** 0 of 5 grounding queries returned the site.
- **Medium:** few self-contained answer passages and no Cyprus data.
- **Low:** no Content-Signal line in robots.txt. This is optional and a policy choice.

### Supplementary

- **Local (38/100, free tier):**
  - No GBP link or embed, and no reviews.
  - The phone number appears only in WhatsApp links, not as plain text or a `tel:` link.
  - The schema has no country or address.
  - Citations were not verified.
- **SXO** (how well each page type matches what searchers expect): homepage gap score 58, city and industry pages about 52. The results for core terms are about 60% guides and 30% agency directories, and trust is the weakest dimension for every visitor type.
- **Visual:**
  - The mobile hero fits, and its buttons are 48 px tall.
  - At 1366×768 the hero buttons fall below the fold.
  - City pages have no main call-to-action near the top.
  - On mobile, the floating chat button covers part of the hero text.
  - Screenshots are in `screenshots/`.
- **Backlinks:** insufficient data. The Common Crawl download timed out and there are no Moz or Bing keys. The homepage links out only to `wa.me`. Register in Search Console and Bing Webmaster Tools to get link data.
