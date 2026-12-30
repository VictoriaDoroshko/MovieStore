import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/widgets/hero";
import { MovieRows } from "@/widgets/movie-rows";
import styles from "./page.module.scss";

export const revalidate = 60;

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Catalog");

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t("title")}</h1>
      <Hero />
      <MovieRows />
    </main>
  );
}
