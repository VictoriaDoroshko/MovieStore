import { cache } from "react";
import type {
  Genre,
  MovieDetails,
  MoviePage,
  MovieSummary,
} from "@/entities/movie/model/types";
import { ApiError, apiGet } from "@/shared/api/apiGet";

/** The API accepts only one filter at a time. */
export type MovieFilter = { list: "popular" | "top_rated" } | { genre: string };

export const getGenres = (language: string) =>
  apiGet<Genre[]>("/catalog/genres", { language });

/** The ten most popular movies of the week, best first. */
export const getTrending = (language: string) =>
  apiGet<MovieSummary[]>("/catalog/trending", { language });

export const getMovies = (language: string, filter: MovieFilter) =>
  apiGet<MoviePage>("/catalog/movies", { language, ...filter });

/**
 * Null if there is no such movie. `slug` is the last part of the page address:
 * only the number at its start matters, so an old or shortened address works.
 */
export const getMovie = cache(
  async (language: string, slug: string): Promise<MovieDetails | null> => {
    const id = /^[1-9]\d*(?=-|$)/.exec(slug)?.[0];
    if (!id) return null;
    try {
      return await apiGet<MovieDetails>(`/catalog/movies/${id}`, { language });
    } catch (error) {
      // 400: the number is too large to be an id.
      if (error instanceof ApiError && [400, 404].includes(error.status)) {
        return null;
      }
      throw error;
    }
  },
);
