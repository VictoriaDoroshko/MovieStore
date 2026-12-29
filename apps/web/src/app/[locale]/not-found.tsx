import { useTranslations } from "next-intl";
import { Link } from "../../shared/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <main className="container">
      <h1>{t("title")}</h1>
      <Link href="/">{t("backToCatalog")}</Link>
    </main>
  );
}
