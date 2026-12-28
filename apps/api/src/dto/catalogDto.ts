export interface GenreDto {
  id: number;
  name: string;
}

export interface TrailerDto {
  site: "YouTube";
  key: string;
}

export interface MovieSummaryDto {
  /** TMDB id. */
  id: number;
  /** `${id}-${slugified title}`; only the leading number identifies the movie. */
  slug: string;
  title: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  year: number | null;
  rating: number | null;
  price: number;
}

export interface MovieDto extends MovieSummaryDto {
  overview: string;
  trailer: TrailerDto | null;
  genres: GenreDto[];
  runtime: number | null;
  currency: "USD";
}

export interface MoviePageDto {
  page: number;
  totalPages: number;
  results: MovieSummaryDto[];
}
