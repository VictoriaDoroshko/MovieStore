"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useIsMounted } from "@/shared/lib/useIsMounted";
import { ACCENTS } from "@/features/theme/model/accent";
import { useAccent } from "@/features/theme/model/useAccent";
import styles from "./ThemeSwitcher.module.scss";

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const isMounted = useIsMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();

  // The server does not know the theme, so the first render assumes light.
  const isDark = isMounted && resolvedTheme === "dark";

  return (
    <div className={styles.root} role="group" aria-label={t("appearance")}>
      <button
        type="button"
        className={styles.themeButton}
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? t("toLight") : t("toDark")}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isDark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          )}
        </svg>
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
