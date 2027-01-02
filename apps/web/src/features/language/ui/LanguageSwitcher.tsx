"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { LANGUAGES } from "@/features/language/model/languages";
import { getPathname, usePathname } from "@/shared/i18n/navigation";
import { routing, type AppLocale } from "@/shared/i18n/routing";
import { ChevronDownIcon } from "@/shared/icons";
import styles from "./LanguageSwitcher.module.scss";

export function LanguageSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const switchTo = (next: AppLocale) => {
    close();
    if (next === locale) return;
    // A full page load on purpose. With router.replace React recreates <html>
    // for the new locale and drops attributes that scripts set on it, such as
    // the color theme.
    const path = getPathname({ href: pathname, locale: next });
    window.location.replace(`${path}${window.location.search}`);
  };

  return (
    <div
      className={styles.root}
      // Safari does not focus a clicked button, so the click focuses this div.
      tabIndex={-1}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={({ key }) => {
        if (key === "Escape" && isOpen) close();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label={`${t("label")}: ${LANGUAGES[locale].code}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        {LANGUAGES[locale].code}
        <ChevronDownIcon />
      </button>

      <ul id={panelId} className={styles.panel} hidden={!isOpen}>
        {routing.locales.map((value) => (
          <li key={value}>
            <button
              type="button"
              lang={value}
              className={styles.option}
              aria-current={value === locale ? "true" : undefined}
              onClick={() => switchTo(value)}
            >
              {LANGUAGES[value].name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
