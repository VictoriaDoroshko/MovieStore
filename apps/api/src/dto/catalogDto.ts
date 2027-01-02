export interface GenreDto {
  id: number;
  name: string;
}

export interface TrailerDto {
  /** YouTube video id. */
  key: string;
  name: string;
}

export interface MovieSummaryDto {
  /** TMDB id. */
  id: number;
  /** `603-the-matrix`, or `603` if the original title is not in Latin letters. */
  slug: string;
  title: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  /** The title as a transparent picture, in the requested language or English. */
  logoUrl: string | null;
  year: number | null;
  rating: number | null;
  price: number;
}

export interface ActorDto {
  /** TMDB id. */
  id: number;
  name: string;
  /** The role. Empty if TMDB does not know it. */
  character: string;
  photoUrl: string | null;
}

export interface MovieDto extends MovieSummaryDto {
  originalTitle: string;
  overview: string;
  /** The best one first. */
  trailers: TrailerDto[];
  genres: GenreDto[];
  runtime: number | null;
  cast: ActorDto[];
  directors: string[];
  currency: "USD";
}

export interface MoviePageDto {
  page: number;
  totalPages: number;
  results: MovieSummaryDto[];
}
