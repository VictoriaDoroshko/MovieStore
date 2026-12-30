import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getPathname } from "./navigation";
import { routing } from "./routing";

/**
 * Tells search engines the main address of a page and its other languages.
 * `path` has no locale: `/movie/603-the-matrix`.
 */
export const getAlternates = (
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> => {
  const inLanguage = (language: Locale) =>
    getPathname({ href: path, locale: language });

  return {
    canonical: inLanguage(locale),
    languages: {
      ...Object.fromEntries(
        routing.locales.map((language) => [language, inLanguage(language)]),
      ),
      // For visitors with any other language.
      "x-default": inLanguage(routing.defaultLocale),
    },
  };
};
