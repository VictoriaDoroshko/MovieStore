import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Catalog");

  return (
    <main className="container">
      <h1>{t("title")}</h1>
      <p>{t("comingSoon")}</p>
    </main>
  );
}
