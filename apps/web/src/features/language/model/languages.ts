import type { AppLocale } from "@/shared/i18n/routing";

/**
 * Names are not translated: people look for the name of their own language.
 * Ukrainian is "UA", because "UK" reads as the United Kingdom.
 */
export const LANGUAGES: Record<AppLocale, { code: string; name: string }> = {
  en: { code: "EN", name: "English" },
  uk: { code: "UA", name: "Українська" },
  sk: { code: "SK", name: "Slovenčina" },
};
