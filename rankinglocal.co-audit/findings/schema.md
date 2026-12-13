# Schema audit v2: rankinglocal.co
Score: 86/100 (v1: 72)

## Detected (JSON-LD, server-rendered; pages: /en, blog post, /en/cities/limassol, /en/industries/cafes)
- Home: ProfessionalService (3 Offers) + FAQPage. Valid.
- Blog post: Article (author Person #founder, publisher ProfessionalService #business) + BreadcrumbList. Valid.
- City and industry: Service (provider #business, areaServed, inLanguage) + BreadcrumbList. Valid.

## Fixed since v1
- Publisher type/@id conflict resolved.
- Founder and Article author share @id #founder.
- Service JSON-LD on city/industry pages.

## Findings
1. Low: @id is on `/` but the home node url is `/en`, while inline provider nodes use `/`. Set home url to https://rankinglocal.co/ (see fixes/01).
2. Low: logo is SVG only (icon.svg, 200 OK). Google prefers raster 112x112+. Needs a raster file.
3. Low: no WebSite node (added in fix 01).
4. Low: no sameAs; no profiles exist yet. Add when GBP/social are created.
5. Low: home founder node has only name; author node carries url. Full Person node added in fix 01.
6. Info: FAQPage on home. FAQ rich results retired May 7 2026; no SERP benefit, AI/GEO benefit unconfirmed.
7. Info: No Review/AggregateRating present (correct; none verified).

## TO CONFIRM
- sameAs URLs (GBP, LinkedIn, Facebook, Instagram)
- Raster logo URL (PNG/JPG, at least 112x112)
- Founder jobTitle, email

## Fix files
- fixes/01-organization-schema.jsonld (WebSite + business + Person graph)
