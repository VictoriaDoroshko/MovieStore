"use client";

import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "../../../shared/i18n/navigation";
import { routing, type AppLocale } from "../../../shared/i18n/routing";
import styles from "./LanguageSwitcher.module.scss";

/** Not translated: people look for the name of their own language. */
const LANGUAGE_NAMES: Record<AppLocale, string> = {
  en: "English",
  uk: "Українська",
  sk: "Slovenčina",
};

export function LanguageSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();

  const switchTo = (next: AppLocale) => {
    // A full page load on purpose. With router.replace React recreates <html>
    // for the new locale and drops attributes that scripts set on it, such as
    // the color theme.
    const path = getPathname({ href: pathname, locale: next });
    window.location.replace(`${path}${window.location.search}`);
  };

  return (
    <label className={styles.root}>
      <span className={styles.label}>{t("label")}</span>
      <select
        value={locale}
        onChange={(event) => switchTo(event.target.value as AppLocale)}
        className={styles.select}
      >
        {routing.locales.map((value) => (
          <option key={value} value={value} lang={value}>
            {LANGUAGE_NAMES[value]}
          </option>
        ))}
      </select>
    </label>
  );
}
