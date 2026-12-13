# Schema audit: rankinglocal.co
Score: 72/100

## Detected (JSON-LD, server-rendered)
- Home /en: ProfessionalService (+OfferCatalog, 3 Offers) and FAQPage. Valid.
- Blog posts (2): Article + BreadcrumbList. Valid.
- Blog index, 4 city pages, 5 industry pages, privacy, terms: BreadcrumbList only.
- /en/audit: none.

## Findings
1. Medium: @id conflict. Post Article publisher declares `{"@type":"Organization","@id":".../#business"}` while the home node is ProfessionalService with the same @id. Use `{"@id":"https://rankinglocal.co/#business"}` only. Also the @id fragment is on `/` while url is `/en` (redirect). Valid but keep consistent: either set url to https://rankinglocal.co/ or move @id to /en#business.
2. Medium: No Service schema on city/industry pages (only breadcrumbs). See fixes/02 (Limassol example; repeat per city/industry).
3. Low: logo is a bare SVG URL; Google prefers raster (PNG/JPG, min 112x112). Publisher has no logo.
4. Low: Article author url `/en#about` and founder are separate nodes with no shared @id; add Person @id. Article lacks `image` size variants (fine).
5. Low: no WebSite node, no sameAs (TO CONFIRM profile URLs: Google Business Profile, social).
6. Info: FAQPage on home. FAQ rich results retired May 7 2026; no SERP benefit, AI/GEO benefit unconfirmed. Harmless; optional to keep.
7. Info: Offer `price` repeated in priceSpecification (fine). priceRange uses an en dash with spaces; fine.
8. Info: No AggregateRating/Review present (good; none to be recommended without verified data).
9. Info: Service-area business, so no streetAddress needed; address (addressCountry CY) optional.

## TO CONFIRM
- sameAs URLs (GBP, LinkedIn, Facebook, Instagram)
- Raster logo URL
- Founder jobTitle, email, foundingDate
- Per-page Service descriptions for each city/industry

## Fixes
- fixes/01-organization-schema.jsonld (cleaned business node, Person @id, ImageObject logo)
- fixes/02-page-schema.jsonld (Service for Limassol; template)
Source not edited.
