import { isLanguage, type Language } from "../services/tmdb";
import { HttpError } from "./httpError";

const DEFAULT_LANGUAGE: Language = "uk";

/** Safe as a Firestore document id: no slashes, dots or `__reserved__` names. */
export const CART_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

export const badRequest = (code: string, message: string) =>
  new HttpError(400, code, message);

export const parsePositiveInt = (value: unknown): number | null =>
  typeof value === "string" && /^[1-9]\d{0,8}$/.test(value)
    ? Number(value)
    : null;

export const parseLanguage = (value: unknown): Language => {
  if (value === undefined) return DEFAULT_LANGUAGE;
  if (isLanguage(value)) return value;
  throw badRequest("invalid_language", "language must be uk, en or sk.");
};

export const parseMovieId = (value: unknown): number => {
  const id = parsePositiveInt(value);
  if (id !== null) return id;
  throw badRequest("invalid_id", "id must be a numeric TMDB movie id.");
};

export const parseCartId = (value: string): string => {
  if (CART_ID_PATTERN.test(value)) return value;
  throw badRequest("invalid_cart_id", "cartId has an invalid format.");
};
