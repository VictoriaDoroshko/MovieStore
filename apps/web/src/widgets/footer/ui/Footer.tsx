import { useTranslations } from "next-intl";
import styles from "./Footer.module.scss";

// Required word for word by the TMDB terms of use, so it is not translated.
const TMDB_NOTICE =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";

export function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>{t("demo")}</p>
        <p lang="en">{TMDB_NOTICE}</p>
      </div>
    </footer>
  );
}
