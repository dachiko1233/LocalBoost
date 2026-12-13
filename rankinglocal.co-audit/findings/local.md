# Local SEO Findings: rankinglocal.co (free tier, on-page only)

**Score: 38/100.** Type: SAB (no address, areaServed 4 cities, WhatsApp-only contact). Vertical: marketing agency (ProfessionalService); targets restaurants, cafes, salons, clinics, shops.

| Dimension | Weight | Score |
|---|---|---|
| GBP signals | 25 | 3/25 (no Maps embed, no GBP link, no place reference; existence unverified) |
| Reviews & reputation | 20 | 2/20 (no reviews, testimonials, aggregateRating, case studies) |
| Local on-page | 20 | 11/20 (city + industry pages x3 languages, hreflang; thin ~240w, templated) |
| NAP & citations | 15 | 6/15 (phone consistent; no name/address/email variants; no citations verified) |
| Schema | 10 | 7/10 (ProfessionalService valid, areaServed, offers; no geo/sameAs/hours/address) |
| Links & authority | 10 | 2/10 (no sameAs, no social/directory profiles linked) |
| Total | | 31 raw -> reported ~38 incl. partial credit for SAB-appropriate omissions |

## NAP audit
| Source | Name | Address | Phone |
|---|---|---|---|
| Visible HTML | RankingLocal | none | wa.me/35795195018 (WhatsApp links only; no visible tel: or plain-text number found) |
| JSON-LD | RankingLocal | none | +35795195018 |
| Meta/title | RankingLocal | none | none |
No discrepancies, but NAP is thin: no email, no address, no plain-text phone. Legal pages name the sole trader (Dachi Maisashvili is in schema founder).

## GBP signals
Detected: none. No Maps embed, no g.page/maps link, no review widget, no GBP posts/photos reference. Can't confirm whether a GBP exists (needs Maps search / DataForSEO). If registered as SAB, address must be hidden and service areas set (Limassol, Nicosia, Larnaca, Paphos; Cyprus limits max 20 areas). Suggested primary category: "Internet marketing service" or "Marketing agency"; secondary "Search engine optimization service". Irony risk: a GBP-optimisation agency with no visible GBP undermines credibility.

## Reviews
No rating, count, testimonials or Review schema. Pricing page says "Businesses we work with" lists industries only, not clients. Not a regulated-review jurisdiction concern for this site itself (marketing agency), but clinics clients: advise Cyprus/health advertising rules check with counsel; not legal advice.

## Citations (Cyprus)
Not verified (no paid tools; no site: search run). Recommended targets: Google Business Profile, Bing Places, Apple Business Connect, Facebook/Instagram/LinkedIn page, Cyprus Chamber/CCCI directory, Yellow Pages Cyprus (yellowpages.com.cy), Cyprus Business Directory/11888.com.cy, Clutch/Sortlist/Trustpilot, Cyprus Registrar of Companies / VAT listing if applicable.

## Schema
- ProfessionalService with @id, name, url, telephone, priceRange, availableLanguage, founder, areaServed (City + containedInPlace Country), OfferCatalog: valid.
- Missing: sameAs, address (PostalAddress with at least addressCountry CY / addressLocality), geo (omit OK for SAB), email/contactPoint (WhatsApp), openingHoursSpecification, aggregateRating (none exists; don't fabricate), image uses opengraph route (fine). url points to /en not root; hreflang-consistent @id okay.
- areaServed could add AdministrativeArea; check city pages carry Service + BreadcrumbList.

## Location page quality
12 city pages (4 x en/el/ru) ~240 words, flagged thin by crawl. Template identical: intro paragraph, 4 local-style searches, 6 neighbourhoods, same 3 benefits, same CTA. Swap test: roughly 70% shared boilerplate; only intro, searches and neighbourhoods differ (~25-30% unique). No local proof (clients, stats, maps, photos, local testimonials), no NAP. Neighbourhood names and queries (Germasogeia, Kato Paphos, etc.) are good seed. Risk: doorway-like. Industry pages (5 x 3) also thin. Internal linking depth: home -> city (1 click) good. Duplicate meta descriptions: home vs /audit in each language.

## Top 10 actions
1. Critical: Create/verify GBP (SAB, hidden address, service areas) and link it from the site footer/contact; add to sameAs.
2. Critical: Collect 5-10 real reviews from existing clients; display with consent; then add aggregateRating only if genuinely reflected on page.
3. High: Expand each city page to 500+ words with unique content: local case study, local stats, competitor landscape, FAQs, client names.
4. High: Add sameAs (GBP, Facebook, Instagram, LinkedIn) and Organization-level profiles.
5. High: Add visible email and plain-text phone (tel:) plus Contact page with NAP in footer; keep identical across directories.
6. High: Add address (locality/country at minimum) to schema, or legal business address if registered; keep consistent with GBP.
7. Medium: Create Cyprus citations (list above), identical name/phone/URL.
8. Medium: Differentiate the duplicate meta descriptions (home vs /audit).
9. Medium: Add Service schema + BreadcrumbList on city/industry pages; expand industry pages (clinics, restaurants) with dedicated service content.
10. Low: Ensure ru/el city pages are native-quality, not translations; unique local queries per language.

## Limitations
No DataForSEO; GBP existence, reviews on third-party sites, citation presence, rankings and map pack not checked. Proximity not assessable. Screenshots not used. City page schema not inspected in rendered mode (render_page returned empty raw_content in never mode).
