# Content Quality findings

Content score 58/100 | On-Page SEO 74/100 | AI citation readiness 55/100
E-E-A-T (internal model): Experience 40, Expertise 50, Authoritativeness 25, Trust 68 => 47
metadata_template.py: site_risk low, templated_ratio 0.0, no shared CTAs. fact_contradictions: none.

## C1 [high] Thin, templated city and industry pages
- Evidence: ~220-260 words each; trigram Jaccard overlap 0.50-0.54 between any two cities and between any two industries. Unique content per city is only 1 intro sentence, 4 sample searches, 6 district names; the rest (3 service blocks, CTA, industries list) is identical. Same pattern in el/ru (216-254 words). 18 of 27 localized pages x3 locales flagged thin by crawler (9 city+industry pages per locale).
- Recommendation: Add 300+ unique words per page of verified local substance: real examples from the operator's own work or a documented sample audit per city/industry, seasonality, language mix of customers, category/attribute specifics (e.g. clinics: GBP medical-policy limits), a city/industry FAQ with FAQPage-free plain Q&A. Otherwise consolidate or noindex until real content exists.
- Effort: L | Surface: /en/cities/*, /en/industries/* (+el, ru) | Verify: word_count>=450 and pairwise 3-gram overlap <0.35 on city and industry pages

## C2 [high] No proof of experience or results
- Evidence: Only 'Illustrative example — not a real client' (Café Aurora, before/after). No named client, testimonial, case study, screenshot, or measured outcome anywhere; hero claims 'Now suggested by ChatGPT' only in the illustrative card. Blog says 'routine we set up for our clients' with no evidence.
- Recommendation: Publish 1-2 real (permissioned) case studies with before/after Maps metrics and dates, or the operator's own test results (e.g. documented AI-answer checks). If no clients yet, say so honestly and offer a documented self-run pilot.
- Effort: M | Surface: Homepage, new /case-studies, blog | Verify: At least one real, dated, attributed result on site

## C3 [high] Weak authority and author E-E-A-T
- Evidence: Dachi Maisashvili is named (blog byline, schema Person) but about section is a 3-line 'Why work with me'; no credentials, years of experience, background, photo evidence, LinkedIn/sameAs, or Cyprus business registration detail on page. Author URL points to /en#about anchor. No external citations: blog claims on Google rules and AI sourcing link to no primary source.
- Recommendation: Add a real bio (experience, why Cyprus, languages), link sameAs profiles, and cite Google Business Profile policy/help pages and any AI-vendor docs in both posts. Add legal entity/trading name and address if applicable (TO CONFIRM with owner).
- Effort: M | Surface: Homepage about, /en/blog/*, Person schema | Verify: Bio has verifiable credentials; each blog post has >=2 primary-source links

## C4 [medium] Descriptions too long / duplicated
- Evidence: Homepage 179 chars, en cities 174-176, el descriptions 189-205 and ru 173-191 chars (truncation risk). Homepage and /audit share an identical description in all 3 locales (6 pages). metadata_template.py: templated_ratio 0.0, site_risk low, no shared CTA phrases (good).
- Recommendation: Apply fixes/04-titles-and-descriptions.csv; keep descriptions <=155 chars and unique per URL.
- Effort: S | Surface: Metadata (all locales) | Verify: No duplicate descriptions; desc_len<=160 for en

## C5 [medium] Blog index untranslated H1 and duplicate
- Evidence: /en/blog and /el/blog both have H1 'Blog'; Greek title uses 'Blog' too.
- Recommendation: Translate H1/title to Ιστολόγιο in el.
- Effort: S | Surface: /el/blog | Verify: H1s unique across locales

## C6 [medium] Thin blog index and audit pages; shallow blog
- Evidence: Blog index 106-123 words, audit 74-82 (expected for tool page but no explanatory copy). Only 2 posts of ~440-470 words each, 2 min read, published Dec 10-11 2026, dateModified equal to datePublished. Below the ~1,500-word topical floor and generic ('what to do' lists with no data, screenshots or Cyprus-specific examples).
- Recommendation: Expand posts with Cyprus-specific examples, screenshots of the review-link flow, and sourced data; add 'last reviewed' dates; add audit-page explanation of methodology and scoring thresholds (they exist as list: 4.5 rating, 100+ reviews, 10+ photos; justify them).
- Effort: M | Surface: /en/blog/*, /en/audit | Verify: Posts >=900 words with sources; audit page explains scoring

## C7 [medium] Voice inconsistency: 'we' vs one person
- Evidence: Copy says 'we', 'our clients', 'Working with us' while the same page says 'You talk to one person' and legal pages name a sole trader. Mixed voice can read as inflated agency claim.
- Recommendation: Use first person singular consistently or state plainly 'I and a small toolset'; aligns with trust positioning.
- Effort: S | Surface: Homepage, city/industry, blog | Verify: No 'we/our clients' where solo

## C8 [low] Cross-page fact consistency: no contradictions found
- Evidence: Prices EUR 39/79/149 consistent between pricing cards, schema priceRange '€39–€149 / month', and 'Plans from €39' on all city/industry pages. Phone +35795195018 in schema matches wa.me link. 4 cities/ 5 industries consistent across homepage, areaServed and lists; email hello@rankinglocal.co consistent in legal pages. Observation: hero says 'across Cyprus' while service is limited to 4 cities (no Famagusta) and coverage lists only those four.
- Recommendation: Change 'across Cyprus' to name the four cities, or add other districts. Re-verify after any price change.
- Effort: S | Surface: Homepage | Verify: fact_contradictions stays empty

## C9 [low] Illustrative content is labelled (positive) but dilutes trust
- Evidence: Both the Café Aurora card and Before/After block are fabricated sample data, clearly marked.
- Recommendation: Keep labels; replace with real data when available (see C2).
- Effort: S | Surface: Homepage | Verify: Labels remain until replaced

## C10 [info] Deterministic metrics
- Evidence: content_quality.py: homepage overall 81, filler 0, AI-pattern 0, density 0.32; city page 78 (thin-content flag), cafes industry 73 (thin-content flag, density 0.26), review blog 75. No AI-typical phrasing hits; text reads plain and human. Advisory only. Greek/Russian were not scored by the script (non-Latin coverage not verified); EN used as proxy.
- Recommendation: None.
- Effort: - | Surface: - | Verify: -

## C11 [low] AI citation readiness moderate
- Evidence: Strengths: direct FAQ answers, plain language, FAQPage + ProfessionalService + Article schema, dated posts. Gaps: no stats, no named sources, no definitions blocks, thin entity proof (no sameAs, no reviews of the business itself).
- Recommendation: Add 'key facts' summary blocks, sourced stats, sameAs, and third-party mentions/reviews of RankingLocal.
- Effort: M | Surface: Homepage, blog | Verify: Posts include cited stats and summary blocks

