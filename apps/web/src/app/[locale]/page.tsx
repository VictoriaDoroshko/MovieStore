import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAlternates } from "@/shared/i18n/getAlternates";
import { Hero } from "@/widgets/hero";
import { MovieRows } from "@/widgets/movie-rows";
import styles from "./page.module.scss";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: getAlternates(locale as Locale, "/") };
}

export default async function CatalogPage({ params }: PageProps) {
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
