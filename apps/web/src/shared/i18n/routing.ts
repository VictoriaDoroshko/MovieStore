import { defineRouting } from "next-intl/routing";

/** The locale is always in the URL, so ISR caches every language separately. */
export const routing = defineRouting({
  locales: ["en", "uk", "sk"],
  defaultLocale: "en",
  localePrefix: "always",
  // The pages list their languages themselves, see `getAlternates`.
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];
