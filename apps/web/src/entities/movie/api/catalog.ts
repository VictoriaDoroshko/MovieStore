import type { Genre, MoviePage } from "@/entities/movie/model/types";
import { apiGet } from "@/shared/api/apiGet";

/** The API accepts only one filter at a time. */
export type MovieFilter = { list: "popular" | "top_rated" } | { genre: string };

export const getGenres = (language: string) =>
  apiGet<Genre[]>("/catalog/genres", { language });

export const getMovies = (language: string, filter: MovieFilter) =>
  apiGet<MoviePage>("/catalog/movies", { language, ...filter });
