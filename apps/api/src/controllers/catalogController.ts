import type { Request } from "express";
import {
  badRequest,
  parseLanguage,
  parseMovieId,
  parsePositiveInt,
} from "../lib/parse";
import { respond } from "../middlewares/respond";
import {
  getGenres,
  getMovie,
  getMovies,
  getTrending,
  MAX_PAGE,
  MOVIE_LISTS,
  type MovieSearch,
} from "../services/tmdb";

const MAX_QUERY_LENGTH = 100;

const parsePage = (value: unknown): number => {
  if (value === undefined) return 1;
  const page = parsePositiveInt(value);
  if (page !== null && page <= MAX_PAGE) return page;
  throw badRequest("invalid_page", `page must be from 1 to ${MAX_PAGE}.`);
};

const parseSearch = ({ list, genre, query }: Request["query"]): MovieSearch => {
  const given = [list, genre, query].filter((value) => value !== undefined);
  if (given.length > 1) {
    throw badRequest(
      "conflicting_filters",
      "Use only one of list, genre or query.",
    );
  }

  if (query !== undefined) {
    const text = typeof query === "string" ? query.trim() : "";
    if (text && text.length <= MAX_QUERY_LENGTH) return { query: text };
    throw badRequest(
      "invalid_query",
      `query must be 1 to ${MAX_QUERY_LENGTH} characters long.`,
    );
  }

  if (genre !== undefined) {
    const genreId = parsePositiveInt(genre);
    if (genreId !== null) return { genre: genreId };
    throw badRequest("invalid_genre", "genre must be a numeric TMDB genre id.");
  }

  if (list === undefined) return { list: "popular" };
  const knownList = MOVIE_LISTS.find((name) => name === list);
  if (knownList) return { list: knownList };
  throw badRequest(
    "invalid_list",
    `list must be one of: ${MOVIE_LISTS.join(", ")}.`,
  );
};

export const listTrending = respond(async (req) =>
  getTrending(parseLanguage(req.query.language)),
);

export const listMovies = respond(async (req) =>
  getMovies(
    parseSearch(req.query),
    parsePage(req.query.page),
    parseLanguage(req.query.language),
  ),
);

export const listGenres = respond(async (req) =>
  getGenres(parseLanguage(req.query.language)),
);

export const showMovie = respond(async (req) =>
  getMovie(parseMovieId(req.params.id), parseLanguage(req.query.language)),
);
