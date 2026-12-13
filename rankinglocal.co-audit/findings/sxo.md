> Carried forward from the v1 audit (2026-12-13, about an hour earlier). Off-site and SERP data; not affected by the deployed code changes.

# SXO Findings: rankinglocal.co

SXO Gap Score (separate from SEO Health Score): **58/100** (homepage). City page ~52, industry page ~52.

## Headline: page-type mismatch (MEDIUM-HIGH)
SERP consensus for "local SEO Cyprus" / "SEO for restaurants Cyprus": roughly 60% informational guides (ranktracker, Cyprus Mail, agency blog posts, LinkedIn articles), 30% agency directories/listicles (Clutch, Sortlist, SE Ranking, Semrush agencies), 10% agency service pages and press releases (FOXVISITS). Confidence moderate (WebSearch snippets only, one query per keyword).
"Google Maps optimisation Limassol": thin SERP, no authoritative dedicated result found. Mostly generic guides. This is an open opportunity for a city service page.
Target pages are service/landing pages (taxonomy: local service landing). They match the commercial angle but there is no informational guide to match the dominant intent, and the 2 blog posts do not target the Cyprus queries. Directory SERPs (Clutch) cannot be beaten by a page-type switch; the answer is to be listed there.

## SERP Features & Question Signals
| Feature | Observation |
|---|---|
| AI Overview | Likely for informational "local SEO Cyprus"; not verifiable via WebSearch |
| Featured snippet | Not verifiable; list-style guides (GBP, citations, NAP, reviews) best placed |
| PAA | Hidden. Question-mining fallback (live Google PAA box hidden in WebSearch): "how to do local SEO in Cyprus", "how much does SEO cost in Cyprus", "best restaurant keywords Limassol", "how to get more Google reviews Cyprus" |
| Video/Image packs | Not observed |
| Local pack | Probable for "SEO agency Cyprus"; Maps result for Limassol queries. Needs a Google Business Profile for RankingLocal |
| Discussions/Forums | Not observed (LinkedIn profile/articles appear) |
| Related searches | Not captured |
Recent competitor signal: FOXVISITS (May 2026) press release positions "AI-first local SEO" in Paphos/Larnaca/Nicosia, the same angle.

## User stories
1. Awareness: "As a Cyprus owner I want to understand what local SEO is for my town" (signal: guide-dominant SERP).
2. Consideration: "I want to compare agencies and prices" (Clutch/Sortlist, $50-99/hr signal). Site has EUR 39/month plans, a strong differentiator.
3. Consideration: "As a Limassol restaurant owner I want keywords like 'seafood restaurant Limassol' handled" (restaurant guide signal).
4. Decision: "I want a free check before paying" (audit form /en/audit, WhatsApp).
5. Awareness: "How are AI assistants choosing businesses?" (AI-first angle; blog post exists).

## Gap analysis (homepage)
- Page type 10/15: clear service page, no informational layer.
- Content depth 9/15: sections for process, pricing, FAQ; city/industry pages only 238-259 words (thin, 6/15).
- UX 11/15: audit CTA clear; /en/audit has 82 words, no schema.
- Schema 11/15: ProfessionalService, Person, OfferCatalog on home; only BreadcrumbList on city/industry. No FAQPage/Service/LocalBusiness-with-geo on those. Run /seo schema.
- Media 3/15: zero content images on city/industry pages; no screenshots, results or video.
- Authority 7/15: new brand, single-person bio, no reviews/case studies/Clutch listing. Run /seo content for E-E-A-T.
- Freshness 7/10: 2 blog posts only.
Issues: audit page reuses the homepage meta description (duplicate); canonical missing on /en/audit; no Cyprus-specific informational content.

## Persona scoring (Relevance/Clarity/Trust/Action, 25 each)
| Persona | Home | City (Limassol) | Industry (restaurants) |
|---|---|---|---|
| Restaurant owner, Limassol, time-poor | 19/17/12/20 =68 | 18/16/11/19 =64 | 20/17/11/19 =67 |
| Cafe/shop owner price-checker | 18/18/12/20 =68 | 17/16/11/19 =63 | 17/16/11/19 =63 |
| Russian/Greek-speaking owner | 17/15/12/19 =63 | 16/14/11/18 =59 | 16/14/11/18 =59 |
| Agency comparer (Clutch visitor) | 14/15/9/16 =54 | 12/13/8/15 =48 | 12/13/8/15 =48 |
| Informational learner | 9/10/10/8 =37 | 8/10/9/8 =35 | 9/10/9/8 =36 |
| Skeptical owner burned by SEO | 15/16/8/15 =54 | 14/15/8/14 =51 | 14/15/8/14 =51 |
Weakest first: informational learner (add guides), skeptical owner (proof/trust), agency comparer (reviews, listings). Trust is the weakest dimension everywhere.

## Recommendations (weakest persona first)
1. Publish Cyprus guides: "Local SEO in Cyprus", "Restaurant SEO Limassol: GBP checklist", "SEO cost in Cyprus" with FAQ schema and local keywords; link into city/industry pages.
2. Add trust: before/after Maps screenshots, a named case study, real reviews, Clutch/Google Business Profile for RankingLocal, a visible phone/WhatsApp.
3. Expand city/industry pages to 800+ words with local specifics (districts, tourist seasonality, sample keywords), images, FAQ and Service schema.
4. Unique meta description and canonical on /en/audit; add WebPage schema.
5. Target "Google Maps optimisation Limassol" directly in the city title/H1 (low competition).
Cross-skill: /seo schema, /seo content, /seo local.

## Limitations
No Google live SERP (WebSearch only, one query per keyword, rankings and features unverified); no volume data; no GSC; wireframes not requested; only crawl-summary metrics used for city/industry pages; homepage rendered data cached, sandbox status not checked; Greek/Russian SERPs not analysed.
