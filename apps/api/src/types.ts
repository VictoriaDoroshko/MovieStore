/** A snapshot of the movie, written only by the server, so it can be trusted. */
export interface CartItem {
  /** TMDB id. */
  movieId: number;
  title: string;
  posterUrl: string | null;
  unitPrice: number;
  quantity: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  totalAmount: number;
}
