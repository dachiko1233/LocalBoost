# Visual findings v2: rankinglocal.co/en and /en/cities/limassol

Method: capture_screenshot.py (desktop 1920x1080, laptop 1366x768, tablet, mobile 375x812 at 2x). Touch sizes estimated from screenshots. Sandbox: Chromium rendered WITHOUT its sandbox. Screenshots: screenshots/{home,limassol}_{desktop,laptop,tablet,mobile}.png

## Fixed since v1
- Home laptop 1366x768: H1 now 3 lines; WhatsApp (~48px tall) and "Free online check" CTAs plus microcopy all above the fold.
- Limassol: WhatsApp + "Free online check" buttons now under the intro, above the fold on laptop and mobile; "Plans from EUR 39 / See pricing" sits below them (visible on laptop).
- Home mobile: microcopy "We reply the same day, in English, Greek or Russian." wraps clear of the floating chat button; no overlap.
- Both captures succeeded first try (no timeout, unlike v1 homepage).

## Remaining / minor
- Limassol laptop: right half of hero still empty (cosmetic).
- Limassol mobile: "Plans from / See pricing" text link falls just below the fold (CTAs are visible); link target ~24px (meets WCAG 2.5.8 minimum, under 44-48px guideline).
- Breadcrumb "Home" ~24px tall (borderline pass).
- Mobile: header + awning take ~125 CSS px of 812 (decorative).
- Chat button (~56px) overlays bottom-right on all viewports but covers no text or CTA.
- Limassol mobile intro is 7 lines before CTAs (CTAs still visible).

## Touch targets (WCAG 2.2 AA 2.5.8)
No failures. Hero CTAs ~48px tall, hamburger visible, no horizontal scroll observed.
