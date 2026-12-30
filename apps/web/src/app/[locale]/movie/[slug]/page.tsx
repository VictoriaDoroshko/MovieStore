import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getMovie } from "@/entities/movie";
import { getAlternates } from "@/shared/i18n/getAlternates";
import { permanentRedirect } from "@/shared/i18n/navigation";
import { MovieInfo } from "@/widgets/movie-details";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export const revalidate = 60;

/** No movie is built ahead: a page is created on the first visit, then kept. */
export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const movie = await getMovie(locale, slug);
  if (!movie) notFound();

  return {
    title: movie.title,
    alternates: getAlternates(locale as Locale, `/movie/${movie.slug}`),
    // Without a description of its own the page keeps the one of the site.
    ...(movie.overview && { description: movie.overview }),
  };
}

export default async function MoviePage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const movie = await getMovie(locale, slug);
  if (!movie) notFound();
  // `/movie/603` and `/movie/603-anything` lead to `/movie/603-the-matrix`.
  if (slug !== movie.slug) {
    permanentRedirect({
      href: `/movie/${movie.slug}`,
      locale: locale as Locale,
    });
  }

  return (
    <main>
      <MovieInfo movie={movie} />
    </main>
  );
}
