# Local SEO Findings v2: rankinglocal.co (free tier, on-page only)

**Score: 41/100 (v1: 38).** Type: SAB (no address, areaServed 4 Cyprus cities, WhatsApp contact). Vertical: marketing agency (ProfessionalService).

| Dimension | Weight | Score |
|---|---|---|
| GBP signals | 25 | 3 (no Maps embed, GBP link or place reference; GBP skipped by owner) |
| Reviews & reputation | 20 | 2 (no reviews, testimonials, case studies; skipped by owner) |
| Local on-page | 20 | 14 (+3: above-fold CTAs on city pages; city/industry pages x3 languages; ~2.9k words incl. template chrome) |
| NAP & citations | 15 | 6 (phone consistent in schema and wa.me; no email, address or plain-text phone; no citations) |
| Schema | 10 | 8 (+1: Service+areaServed and BreadcrumbList on city pages; still no sameAs, geo, hours) |
| Links & authority | 10 | 2 (no sameAs or profile links) |
| Total | | raw 35, reported 41 with SAB partial credit for legitimately omitted address/hours/geo |

## Fixed since v1
- Service schema with per-city areaServed and provider @id link to ProfessionalService on city pages (verified on /en/cities/limassol).
- BreadcrumbList on city pages.
- Above-fold CTAs on city pages.

## NAP audit
| Source | Name | Address | Phone |
|---|---|---|---|
| Visible HTML | RankingLocal | none | wa.me/35795195018 only |
| JSON-LD | RankingLocal | none | +35795195018 |
No conflicts; NAP is thin (no email, no visible plain-text number).

## Schema notes
Homepage: ProfessionalService (@id https://rankinglocal.co/#business, url /en, areaServed x4, OfferCatalog with 3 prices) + FAQPage. Valid. Missing sameAs, email, contactPoint. @id points at the root, which 308-redirects to /en (harmless but keep consistent). Do not add aggregateRating until genuine reviews exist.

## Prioritized actions
1. High: Create and verify a GBP (Service-area business, category "Internet marketing service" or similar), link it from the site and add to sameAs.
2. High: Collect real client reviews/testimonials or case studies and show them (no fabricated ratings).
3. High: Add sameAs (LinkedIn, Facebook, Instagram, GBP) to schema and footer links.
4. Medium: Build Tier 1 citations (Yelp, Cyprus directories e.g. Golden Pages, Cyprus Chamber listings) with identical NAP.
5. Medium: Add contactPoint (WhatsApp), a visible email and plain-text phone in footer/contact.
6. Medium: Make city pages more unique (local examples, neighbourhoods, competitor-density data); swap test still marginal for templated pages.
7. Medium: Fix duplicate meta description between / and /en/audit (and el/ru equivalents).
8. Low: Add geo/areaServed polygons or Place sameAs (Wikipedia/Wikidata) for cities.
9. Low: Use consistent @id host path.
10. Low: Publish local-proof blog posts to earn local links.

## Limitations
Free tier only; no DataForSEO, so GBP existence, citations, review velocity and backlinks were not verified. Proximity not assessable.
