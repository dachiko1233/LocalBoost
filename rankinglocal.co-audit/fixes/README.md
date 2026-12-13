# Ready-to-Paste Fix Kit: rankinglocal.co (2026-12-13)

| File | Where it goes | Ready? |
|---|---|---|
| 01-organization-schema.jsonld | Homepage JSON-LD: replaces the ProfessionalService node (keep OfferCatalog) | Partly. Add sameAs once the profiles exist. |
| 02-page-schema.jsonld | Service JSON-LD template: copy it for each city and industry page | Yes |
| 03-robots-content-signal.txt | `frontend/src/app/robots.ts` | Optional, your policy choice |
| 04-titles-and-descriptions.csv | Translation files (`messages/*.json`, meta keys) | EN yes. EL and RU need native review. |
| 05-copy-and-offsite.md | About page copy and off-site profiles | Needs your facts |
| 06-fonts-and-headers.md | layout.tsx, proxy.ts, next.config.ts | Yes |

## TO CONFIRM
- sameAs profile URLs (Google Business Profile, LinkedIn, Facebook). None were found.
- Whether a Google Business Profile for RankingLocal exists.
- A raster logo URL (512px PNG).
- Founder jobTitle, contact email, foundingDate.
- Greek and Russian meta descriptions need native-speaker review.

## How to verify
- Rich Results Test or validator.schema.org for each changed page.
- `curl -sI https://rankinglocal.co/` should show 301 or 308, plus HSTS.
- Re-run `/seo audit https://rankinglocal.co` on 2027-01-12.
