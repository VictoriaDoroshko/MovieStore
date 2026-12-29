import { defineRouting } from "next-intl/routing";

/** The locale is always in the URL, so ISR caches every language separately. */
export const routing = defineRouting({
  locales: ["en", "uk", "sk"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];
