"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useIsMounted } from "@/shared/hooks/useIsMounted";
import { MoonIcon, SunIcon } from "@/shared/icons";
import { ACCENTS } from "@/features/theme/model/accent";
import { useAccent } from "@/features/theme/model/useAccent";
import styles from "./ThemeSwitcher.module.scss";

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const isMounted = useIsMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();

  // The server does not know the theme, so the first render assumes light. Only
  // the labels depend on it: CSS picks the icon and the selected accent from the
  // attributes of <html>, which are set before the first paint.
  const isDark = isMounted && resolvedTheme === "dark";

  return (
    <div className={styles.root} role="group" aria-label={t("appearance")}>
      <button
        type="button"
        className={styles.themeButton}
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? t("toLight") : t("toDark")}
      >
        <span className={styles.moon}>
          <MoonIcon />
        </span>
        <span className={styles.sun}>
          <SunIcon />
        </span>
      </button>

      {ACCENTS.map((value) => (
        <button
          key={value}
          type="button"
          className={styles.swatch}
          data-accent-value={value}
          aria-label={t("accent", { name: t(`accents.${value}`) })}
          aria-pressed={accent === value}
          onClick={() => setAccent(value)}
        />
      ))}
    </div>
  );
}
