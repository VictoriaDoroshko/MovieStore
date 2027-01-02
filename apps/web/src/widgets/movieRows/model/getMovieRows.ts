import {
  getGenres,
  getMovies,
  getTrending,
  type MovieSummary,
} from "@/entities/movie";

/**
 * Genres shown on the home page, by TMDB id and in this order:
 * action, adventure, animation, comedy, crime, documentary.
 */
const GENRE_IDS = [28, 12, 16, 35, 80, 99];

export interface MovieRowData {
  key: string;
  /** A list has a translated title in the interface, a genre comes with one. */
  title: { list: "topTen" | "popular" | "topRated" } | { genre: string };
  movies: MovieSummary[];
  isRanked?: boolean;
}

/** Old and little-known films often have none and look poor on the home page. */
const hasPicture = ({ backdropUrl, posterUrl }: MovieSummary) =>
  backdropUrl !== null || posterUrl !== null;

export async function getMovieRows(locale: string): Promise<MovieRowData[]> {
  const genres = getGenres(locale);

  const rows = await Promise.all([
    getTrending(locale).then((movies): MovieRowData => ({
      key: "top_ten",
      title: { list: "topTen" },
      movies,
      isRanked: true,
    })),
    getMovies(locale, { list: "popular" }).then(
      ({ results }): MovieRowData => ({
        key: "popular",
        title: { list: "popular" },
        movies: results,
      }),
    ),
    getMovies(locale, { list: "top_rated" }).then(
      ({ results }): MovieRowData => ({
        key: "top_rated",
        title: { list: "topRated" },
        movies: results,
      }),
    ),
    ...GENRE_IDS.map(async (id): Promise<MovieRowData | null> => {
      const genre = (await genres).find((item) => item.id === id);
      if (!genre) return null;
      const { results } = await getMovies(locale, { genre: String(id) });
      return {
        key: `genre-${id}`,
        title: { genre: genre.name },
        movies: results,
      };
    }),
  ]);

  return rows
    .filter((row) => row !== null)
    .map((row) =>
      row.isRanked ? row : { ...row, movies: row.movies.filter(hasPicture) },
    )
    .filter((row) => row.movies.length > 0);
}
