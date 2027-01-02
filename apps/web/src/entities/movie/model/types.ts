// The same shapes as in apps/api/src/dto/catalogDto.ts.

export interface Genre {
  id: number;
  name: string;
}

export interface MovieSummary {
  /** TMDB id. */
  id: number;
  slug: string;
  title: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  /** The title as a transparent picture. */
  logoUrl: string | null;
  year: number | null;
  rating: number | null;
  /** USD. Set by the server. */
  price: number;
}

export interface Actor {
  /** TMDB id. */
  id: number;
  name: string;
  /** The role. Empty if TMDB does not know it. */
  character: string;
  photoUrl: string | null;
}

export interface Trailer {
  /** YouTube video id. */
  key: string;
  name: string;
}

export interface MovieDetails extends MovieSummary {
  originalTitle: string;
  /** Empty if TMDB has no description. */
  overview: string;
  /** The best one first. */
  trailers: Trailer[];
  genres: Genre[];
  /** Minutes. */
  runtime: number | null;
  cast: Actor[];
  directors: string[];
}

export interface MoviePage {
  page: number;
  totalPages: number;
  results: MovieSummary[];
}
