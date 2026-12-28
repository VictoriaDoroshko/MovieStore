import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/httpError";
import {
  getGenres,
  getMovie,
  getMovies,
  getTrending,
  isLanguage,
  MAX_PAGE,
  MOVIE_LISTS,
  type Language,
  type MovieSearch,
} from "../services/tmdb";

const DEFAULT_LANGUAGE: Language = "uk";
const MAX_QUERY_LENGTH = 100;

const badRequest = (code: string, message: string) =>
  new HttpError(400, code, message);

const parsePositiveInt = (value: unknown): number | null =>
  typeof value === "string" && /^[1-9]\d{0,8}$/.test(value)
    ? Number(value)
    : null;

const parseLanguage = (value: unknown): Language => {
  if (value === undefined) return DEFAULT_LANGUAGE;
  if (isLanguage(value)) return value;
  throw badRequest("invalid_language", "language must be uk, en or sk.");
};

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

/** Sends the result as JSON and passes any error to the error middleware. */
const respond =
  (load: (req: Request) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.json(await load(req));
    } catch (error) {
      next(error);
    }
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

export const showMovie = respond(async (req) => {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    throw badRequest("invalid_id", "id must be a numeric TMDB movie id.");
  }
  return getMovie(id, parseLanguage(req.query.language));
});
