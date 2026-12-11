import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "el", "ru"],
  defaultLocale: "en",
  // hreflang is emitted per page in <head> (only for locales a page really exists in), not as Link headers.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
