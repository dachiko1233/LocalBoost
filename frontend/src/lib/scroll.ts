// Scrolls so a section's content sits in the middle of the screen, below the sticky header.
// The section's padding is ignored, so the heading and cards are what gets centred.
// Content taller than the screen is aligned to the top instead, so its heading stays visible.

const HEADER = 73; // sticky header height incl. border
const GAP = 12; // minimum space under the header

export function scrollToSection(id: string): boolean {
  const section = document.getElementById(id);
  if (!section) return false;
  const target = (section.firstElementChild as HTMLElement | null) ?? section;

  const rect = target.getBoundingClientRect();
  const available = window.innerHeight - HEADER;
  const offset = Math.max(GAP, (available - rect.height) / 2);
  const top = window.scrollY + rect.top - HEADER - offset;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
  return true;
}
