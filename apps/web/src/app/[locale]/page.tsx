import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getAlternates } from "@/shared/i18n/getAlternates";
import { Hero } from "@/widgets/hero";
import { MovieRows } from "@/widgets/movie-rows";
import styles from "./page.module.scss";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: getAlternates(await getLocale(), "/") };
}

export default async function CatalogPage() {
  const t = await getTranslations("Catalog");

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t("title")}</h1>
      <Hero />
      <MovieRows />
    </main>
  );
}
