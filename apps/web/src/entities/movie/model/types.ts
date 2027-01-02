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

export interface MovieDetails extends MovieSummary {
  originalTitle: string;
  /** Empty if TMDB has no description. */
  overview: string;
  genres: Genre[];
  /** Minutes. */
  runtime: number | null;
}

export interface MoviePage {
  page: number;
  totalPages: number;
  results: MovieSummary[];
}
