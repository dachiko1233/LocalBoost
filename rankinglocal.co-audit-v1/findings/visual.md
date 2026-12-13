# Visual findings: rankinglocal.co/en and /en/cities/limassol

Method: screenshots via claude-seo capture_screenshot.py. Touch-target sizes are estimated from the screenshots, not measured in the DOM, because the DOM-measurement script could not run.
Sandbox: Chromium rendered WITHOUT its sandbox (Ubuntu userns restriction).
Caveat: the first desktop capture of the homepage timed out at 30s. A retry with a 60s timeout succeeded. This may indicate slow loading.

## Homepage
- Desktop 1920x1080: the H1 "Found on Google Maps. Recommended by AI.", the subhead, the primary CTA "Message us on WhatsApp", the secondary CTA "Free online check" and the "Get in touch" header button are all above the fold. The value proposition is clear. The mock card is labelled "Illustrative example - not a real client", which is honest. Reply-time microcopy is present.
- Laptop 1366x768: the H1 and subhead are visible, but BOTH hero CTAs fall below the fold. The H1 is very large (about 4 lines) and pushes them down. Medium issue.
- Mobile 375x812: the hero fits. Both CTAs are visible and are about 48px tall (full-size targets). The hamburger is visible. No horizontal scroll observed. Body copy is large (18px or more).
- Mobile issue: the floating chat button (about 56px, bottom-right) overlaps the microcopy "We reply the same day, in English, Greek or Russian." and clips the word "Greek". Fix by adding right padding or moving the widget.
- The decorative awning strip takes about 125px on mobile (header plus awning is about 125px of 812) and adds no content. Minor.

## Limassol page
- Desktop: the H1 "Get found on Google Maps in Limassol", the intro and "Plans from EUR 39 a month. See pricing" are visible. There is NO primary CTA above the fold, only the header "Get in touch". The hero has a large empty right half. The page lacks the WhatsApp/check CTAs used on the homepage.
- Mobile: same. "See pricing" is a text-only link about 24px tall. That meets WCAG 2.5.8 AA at the 24px minimum but is below the 44-48px mobile guideline. The chat button floats over the page but causes no text overlap here.
- The intro paragraph is long (7 lines on mobile) before any action.

## Touch targets (WCAG 2.2 AA 2.5.8)
- No failures at the 24px minimum were seen in the screenshots. Borderline items: the text link "See pricing" and the breadcrumb "Home" link (about 24px tall). The language switcher (EN / EL / RU) on desktop is small text; its location in the mobile menu was not verified.

## Recommendations
1. Add the WhatsApp CTA plus the free-check CTA to the city-page hero.
2. Reduce H1 size or hero padding so the CTAs show at 1366x768.
3. Fix the chat widget overlap on mobile.
4. Make "See pricing" a button with a 44px or larger target.
5. Investigate the slow load (timeout on the first desktop capture).
