import type {
  GenreDto,
  MovieDto,
  MoviePageDto,
  MovieSummaryDto,
  TrailerDto,
} from "../dto/catalogDto";
import { HttpError } from "../lib/httpError";
import { limitConcurrency } from "../lib/limitConcurrency";
import { priceFor } from "../lib/price";
import { slugify } from "../lib/slugify";
import { TtlCache } from "../lib/ttlCache";

const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 1000;
const MAX_PARALLEL_REQUESTS = 8;
const REQUEST_TIMEOUT_MS = 8000;
const MAX_RETRY_DELAY_MS = 5000;
const TRENDING_LIMIT = 10;
/** Logos are optional, so a list does not wait for them any longer. */
const MAX_LOGO_WAIT_MS = 3000;
const MAX_ACTORS = 12;
const MAX_TRAILERS = 6;

export const MAX_PAGE = 5;

const TMDB_LANGUAGES = { uk: "uk-UA", en: "en-US", sk: "sk-SK" } as const;
export type Language = keyof typeof TMDB_LANGUAGES;

export const MOVIE_LISTS = ["popular", "top_rated", "now_playing"] as const;
export type MovieList = (typeof MOVIE_LISTS)[number];

export type MovieSearch =
  { list: MovieList } | { genre: number } | { query: string };

interface TmdbMovie {
  id: number;
  adult?: boolean;
  title?: string | null;
  original_title?: string | null;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string | null;
  vote_average?: number;
}

interface TmdbPage {
  page: number;
  total_pages: number;
  results: TmdbMovie[];
}

interface TmdbGenre {
  id: number;
  name?: string | null;
}

export interface TmdbVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1: string | null;
}

export interface TmdbLogo {
  file_path: string;
  iso_639_1: string | null;
}

interface TmdbMovieDetails extends TmdbMovie {
  overview?: string | null;
  runtime?: number | null;
  genres?: TmdbGenre[];
  videos?: { results: TmdbVideo[] };
  credits?: {
    cast: {
      id: number;
      name: string;
      character?: string | null;
      profile_path?: string | null;
    }[];
    crew: { name: string; job: string }[];
  };
}

const cache = new TtlCache(CACHE_TTL_MS, CACHE_MAX_ENTRIES);
const limit = limitConcurrency(MAX_PARALLEL_REQUESTS);

export const isLanguage = (value: unknown): value is Language =>
  typeof value === "string" && Object.hasOwn(TMDB_LANGUAGES, value);

export const toTmdbLanguage = (language: Language): string =>
  TMDB_LANGUAGES[language];

const send = async (url: URL): Promise<Response> => {
  try {
    return await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    // Only the name: a fetch error message can quote the Authorization header.
    const reason = error instanceof Error ? error.name : "unknown error";
    return unavailable(url, reason);
  }
};

const unavailable = (url: URL, reason: string): never => {
  console.error(`[tmdb] ${url.pathname} failed: ${reason}`);
  throw new HttpError(
    502,
    "catalog_unavailable",
    "The movie catalog is temporarily unavailable. Please try again later.",
  );
};

const retryDelay = (response: Response): number => {
  const seconds = Number(response.headers.get("retry-after") ?? 1);
  // Retry-After may also be a date, which is not a number.
  const delay = Number.isFinite(seconds) ? seconds * 1000 : 1000;
  return Math.min(Math.max(delay, 0), MAX_RETRY_DELAY_MS);
};

const request = async <T>(url: URL): Promise<T> => {
  let response = await send(url);
  if (response.status === 429) {
    const delay = retryDelay(response);
    await new Promise((resolve) => setTimeout(resolve, delay));
    response = await send(url);
  }
  if (response.status === 404) {
    throw new HttpError(404, "movie_not_found", "Movie not found.");
  }
  if (!response.ok) return unavailable(url, `HTTP ${response.status}`);
  try {
    return (await response.json()) as T;
  } catch {
    return unavailable(url, "unreadable response body");
  }
};

const get = <T>(
  path: string,
  language: Language,
  params: Record<string, string> = {},
): Promise<T> => {
  const url = new URL(`${API_URL}${path}`);
  url.search = new URLSearchParams({
    ...params,
    include_adult: "false",
    language: toTmdbLanguage(language),
  }).toString();
  return cache.getOrLoad(url.toString(), () => limit(() => request<T>(url)));
};

const imageUrl = (size: string, path?: string | null): string | null =>
  path ? `${IMAGE_URL}/${size}${path}` : null;

type MovieBase = Omit<MovieSummaryDto, "logoUrl">;

const toMovieBase = (movie: TmdbMovie): MovieBase => {
  const title = movie.title || movie.original_title || "";
  // The original title, so that the slug is the same in every language.
  const titleSlug = slugify(movie.original_title ?? "");
  const year = Number(movie.release_date?.slice(0, 4)) || null;
  return {
    id: movie.id,
    slug: titleSlug ? `${movie.id}-${titleSlug}` : String(movie.id),
    title,
    posterUrl: imageUrl("w500", movie.poster_path),
    backdropUrl: imageUrl("w1280", movie.backdrop_path),
    year,
    // TMDB sends 0 when nobody has voted yet.
    rating: movie.vote_average
      ? Math.round(movie.vote_average * 10) / 10
      : null,
    price: priceFor(year, new Date().getFullYear()),
  };
};

/** The user's language, then English. */
export const pickLogo = (
  logos: TmdbLogo[],
  language: Language,
): string | null => {
  const logo =
    logos.find(({ iso_639_1 }) => iso_639_1 === language) ??
    logos.find(({ iso_639_1 }) => iso_639_1 === "en");
  // TMDB also serves its SVG logos as PNG.
  return imageUrl("w500", logo?.file_path.replace(/\.svg$/, ".png"));
};

/** Logos in all our languages, so that every language shares one request. */
const getLogos = (movieId: number): Promise<TmdbLogo[]> => {
  const url = new URL(`${API_URL}/movie/${movieId}/images`);
  const languages = Object.keys(TMDB_LANGUAGES).join(",");
  url.searchParams.set("include_image_language", languages);

  return cache.getOrLoad(url.toString(), async () => {
    const { logos } = await limit(() => request<{ logos: TmdbLogo[] }>(url));
    // The response also lists every poster and backdrop: do not cache those.
    return logos.map(({ file_path, iso_639_1 }) => ({ file_path, iso_639_1 }));
  });
};

const toSummaries = async (
  movies: TmdbMovie[],
  language: Language,
): Promise<MovieSummaryDto[]> => {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<TmdbLogo[]>((resolve) => {
    timer = setTimeout(() => resolve([]), MAX_LOGO_WAIT_MS);
  });

  const summaries = await Promise.all(
    movies.map(async (movie) => {
      const logos = getLogos(movie.id).catch(() => []);
      return {
        ...toMovieBase(movie),
        logoUrl: pickLogo(await Promise.race([logos, timeout]), language),
      };
    }),
  );
  clearTimeout(timer);
  return summaries;
};

const withoutAdult = (movies: TmdbMovie[]): TmdbMovie[] =>
  movies.filter((movie) => !movie.adult);

const fillGenreNames = (
  genres: TmdbGenre[],
  fallback: TmdbGenre[],
): GenreDto[] =>
  genres.map(({ id, name }) => ({
    id,
    name: name || fallback.find((genre) => genre.id === id)?.name || "",
  }));

/**
 * Official first, then the user's language, then English. Teasers are often
 * vertical clips for phones, so they are used only when there is no trailer.
 */
export const pickTrailers = (
  videos: TmdbVideo[],
  language: Language,
): TrailerDto[] => {
  const rank = (video: TmdbVideo): number[] => [
    video.official ? 0 : 1,
    video.iso_639_1 === language ? 0 : video.iso_639_1 === "en" ? 1 : 2,
  ];
  const ofType = (type: string) =>
    videos.filter((video) => video.site === "YouTube" && video.type === type);
  const trailers = ofType("Trailer");

  return (trailers.length > 0 ? trailers : ofType("Teaser"))
    .sort((a, b) => {
      const other = rank(b);
      return (
        rank(a)
          .map((value, index) => value - other[index])
          .find((difference) => difference !== 0) ?? 0
      );
    })
    .slice(0, MAX_TRAILERS)
    .map(({ key, name }) => ({ key, name }));
};

export const getTrending = async (
  language: Language,
): Promise<MovieSummaryDto[]> => {
  const page = await get<TmdbPage>("/trending/movie/week", language);
  const movies = withoutAdult(page.results).slice(0, TRENDING_LIMIT);
  return toSummaries(movies, language);
};

export const getMovies = async (
  search: MovieSearch,
  page: number,
  language: Language,
): Promise<MoviePageDto> => {
  const params = { page: String(page) };
  let response: TmdbPage;
  if ("query" in search) {
    response = await get("/search/movie", language, {
      ...params,
      query: search.query,
    });
  } else if ("genre" in search) {
    response = await get("/discover/movie", language, {
      ...params,
      with_genres: String(search.genre),
      sort_by: "popularity.desc",
    });
  } else {
    response = await get(`/movie/${search.list}`, language, params);
  }
  return {
    page: response.page,
    totalPages: Math.min(response.total_pages, MAX_PAGE),
    results: await toSummaries(withoutAdult(response.results), language),
  };
};

export const getGenres = async (language: Language): Promise<GenreDto[]> => {
  const load = async (locale: Language) =>
    (await get<{ genres: TmdbGenre[] }>("/genre/movie/list", locale)).genres;

  const genres = await load(language);
  const isComplete = language === "en" || genres.every(({ name }) => name);
  return fillGenreNames(genres, isComplete ? [] : await load("en"));
};

export const getMovie = async (
  id: number,
  language: Language,
): Promise<MovieDto> => {
  const load = (locale: Language) =>
    get<TmdbMovieDetails>(`/movie/${id}`, locale, {
      append_to_response: "videos,credits",
      include_video_language: [...new Set([locale, "en", "null"])].join(","),
    });

  const movie = await load(language);
  if (movie.adult) {
    throw new HttpError(404, "movie_not_found", "Movie not found.");
  }

  const genres = movie.genres ?? [];
  const isComplete =
    language === "en" ||
    (movie.title && movie.overview && genres.every(({ name }) => name));
  const english = isComplete ? null : await load("en");
  const title = movie.title || english?.title;
  const [summary] = await toSummaries([{ ...movie, title }], language);

  return {
    ...summary,
    originalTitle: movie.original_title || "",
    overview: movie.overview || english?.overview || "",
    trailers: pickTrailers(movie.videos?.results ?? [], language),
    genres: fillGenreNames(genres, english?.genres ?? []),
    runtime: movie.runtime || null,
    cast: (movie.credits?.cast ?? []).slice(0, MAX_ACTORS).map((actor) => ({
      id: actor.id,
      name: actor.name,
      character: actor.character || "",
      photoUrl: imageUrl("w185", actor.profile_path),
    })),
    directors: (movie.credits?.crew ?? [])
      .filter(({ job }) => job === "Director")
      .map(({ name }) => name),
    currency: "USD",
  };
};
