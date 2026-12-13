# Content Quality re-audit (v2)

Content Quality 60/100 (v1 58) | On-Page SEO 84/100 (v1 74) | AI citation readiness 55
E-E-A-T (unchanged): Exp 40, Expertise 50, Authority 25, Trust 68.
metadata_template.py: 45 pages, site_risk low, templated_ratio 0.0. fact_contradictions: none.

## Fixed since v1
- Homepage description shortened (179 to 148 chars) and no longer duplicates /audit (audit duplicate remains only because /audit is noindex)
- en city descriptions 153-155 chars (were 174-176)
- en/el/ru industry descriptions all <=157 chars; ru industries 124-135
- el homepage/city/industry descriptions now 135-157 (were 189-205)
- ru descriptions 124-150 (were 173-191)
- WhatsApp and free-check CTAs above the fold on city/industry pages (conversion/SXO, not content)
- No templated or shared-CTA metadata; 0 missing titles/descriptions, 0 duplicate titles

## Remaining findings

### [high] Thin, templated city and industry pages (unchanged)
- Evidence: Still 222-266 words per city/industry page in en/el/ru (crawler lists all 27 as under 300w); body copy was not expanded, so v1 3-gram overlap of ~0.50-0.54 between sibling pages still applies (not re-measured, no sampled HTML in raw/).
- Recommendation: Add 300+ unique words per page of verified local substance (real sample audit per city/industry, category-specific rules, local FAQ) or noindex until it exists.
- Effort: L | Surface: /en|/el|/ru cities/*, industries/* | Verify: word_count>=450 and pairwise 3-gram overlap <0.35

### [high] No real proof of experience or results (unchanged)
- Evidence: Homepage still relies on labelled illustrative Cafe Aurora data; no named client, case study or measured outcome found.
- Recommendation: Publish 1-2 permissioned dated case studies, or a documented self-run pilot; say plainly if no clients yet.
- Effort: M | Surface: Homepage, new /case-studies | Verify: At least one real dated attributed result

### [high] Weak author authority / no primary-source citations (unchanged)
- Evidence: Single-person byline with no credentials/sameAs; blog posts (400-486 words) cite no Google or AI-vendor primary sources.
- Recommendation: Add real bio, sameAs links, and >=2 primary-source links per post.
- Effort: M | Surface: Homepage about, blog, Person schema | Verify: Bio verifiable; posts have >=2 primary links

### [medium] Remaining over-length descriptions and titles
- Evidence: Descriptions >160: en/terms 167, el/privacy 193, el/terms 166, ru/privacy 177, ru/terms 176, el/blog/get-more-google-reviews 161. Greek titles of 92-97 chars on el blog posts (and el home 71, ~70 on el city pages) and 72-78 on en/ru blog posts exceed ~60 chars and will truncate.
- Recommendation: Apply fixes/04-titles-and-descriptions.csv; shorten blog titles (especially el) toward <=65 chars.
- Effort: S | Surface: privacy, terms (3 locales), el blog, blog titles | Verify: desc_len<=160; title_len<=65 on indexed pages

### [medium] Blog and /el/blog H1 duplicate; blog thin
- Evidence: Duplicate H1 'Blog' on /en/blog and /el/blog persists. Two posts only (~400-486 words), below 1,500 floor; blog index ~110-123 words. dateModified likely still equals datePublished.
- Recommendation: Translate el H1 to Ιστολόγιο; expand posts with Cyprus examples, sources, last-reviewed dates.
- Effort: M | Surface: /el/blog, /*/blog/* | Verify: H1s unique; posts >=900 words with sources

### [medium] Voice inconsistency we vs single operator (unverified fixed)
- Evidence: Not re-sampled; descriptions still use 'We'/'Βοηθάμε'/'Помогаем' while legal pages name a sole trader.
- Recommendation: Use consistent first-person singular or state solo operation.
- Effort: S | Surface: Homepage, city/industry, meta | Verify: No 'we/our clients' where solo

### [low] Homepage description still says Cyprus-wide; service limited to 4 cities
- Evidence: Homepage description now says 'in Cyprus' (v1 recommendation was to name the four cities or widen coverage). Prices EUR 39 consistent in city descriptions (no fact_contradictions found in metadata).
- Recommendation: Name the four cities in hero/description or confirm wider coverage.
- Effort: S | Surface: Homepage | Verify: fact_contradictions stays empty

### [info] Deterministic metrics
- Evidence: content_quality.py on homepage: overall 75 (v1 81), filler 0, AI-pattern 0, density 0.265, repetition 14 (v1 81 used a different extraction; treat as advisory, no AI-typical phrases). metadata_template.py: 45 pages, templated_ratio 0.0, site_risk low, no shared CTAs. Duplicate descriptions: only /en/audit vs homepage (noindex audit, ignored); duplicate_titles none.
- Recommendation: None.
- Effort: - | Surface: - | Verify: -
