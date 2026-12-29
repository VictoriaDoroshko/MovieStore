import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "../../../features/language";
import { ThemeSwitcher } from "../../../features/theme";
import { Link } from "../../../shared/i18n/navigation";
import styles from "./Header.module.scss";

export function Header() {
  const t = useTranslations("Header");

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          Movie<span>Store</span>
        </Link>
        <nav className={styles.nav} aria-label={t("mainNav")}>
          <Link href="/">{t("catalog")}</Link>
        </nav>
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>
    </header>
  );
}
