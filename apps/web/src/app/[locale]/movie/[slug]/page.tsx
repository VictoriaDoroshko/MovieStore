import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getMovie } from "@/entities/movie";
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
    // Without a description of its own the page keeps the one of the site.
    ...(movie.overview && { description: movie.overview }),
  };
}

export default async function MoviePage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const movie = await getMovie(locale, slug);
  if (!movie) notFound();

  return (
    <main>
      <MovieInfo movie={movie} />
    </main>
  );
}
