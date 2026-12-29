import { IsInt, IsPositive, Matches } from "class-validator";
import { CART_ID_PATTERN } from "../lib/parse";

export default class AddToCartDto {
  @Matches(CART_ID_PATTERN)
  cartId!: string;

  /** TMDB id. */
  @IsInt()
  @IsPositive()
  movieId!: number;
}
