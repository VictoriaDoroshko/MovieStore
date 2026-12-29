import type AddToCartDto from "../dto/addToCartDto";
import { db } from "../firebaseConfig";
import { addOne, readItems, removeOne, toCart } from "../lib/cart";
import { HttpError } from "../lib/httpError";
import { parseCartId, parseLanguage, parseMovieId } from "../lib/parse";
import { respond } from "../middlewares/respond";
import { getMovie } from "../services/tmdb";

const cartRef = (cartId: string) => db.collection("carts").doc(cartId);

export const addToCart = respond(async (req) => {
  const { cartId, movieId } = req.body as AddToCartDto;
  const movie = await getMovie(movieId, parseLanguage(req.query.language));
  const ref = cartRef(cartId);

  // A transaction, so that two quick clicks do not overwrite each other.
  return db.runTransaction(async (transaction) => {
    const doc = await transaction.get(ref);
    const items = addOne(readItems(doc.data()), {
      movieId: movie.id,
      title: movie.title,
      posterUrl: movie.posterUrl,
      unitPrice: movie.price,
    });
    transaction.set(ref, { cartId, items });
    return toCart(cartId, items);
  });
});

export const getCart = respond(async (req) => {
  const cartId = parseCartId(req.params.cartId);
  const doc = await cartRef(cartId).get();
  return toCart(cartId, readItems(doc.data()));
});

export const removeFromCart = respond(async (req) => {
  const cartId = parseCartId(req.params.cartId);
  const movieId = parseMovieId(req.params.movieId);
  const ref = cartRef(cartId);

  return db.runTransaction(async (transaction) => {
    const items = readItems((await transaction.get(ref)).data());
    if (!items.some((item) => item.movieId === movieId)) {
      throw new HttpError(
        404,
        "item_not_found",
        "The movie is not in the cart.",
      );
    }
    const remaining = removeOne(items, movieId);
    transaction.set(ref, { cartId, items: remaining });
    return toCart(cartId, remaining);
  });
});

export const removeCart = respond(async (req) => {
  const cartId = parseCartId(req.params.cartId);
  await cartRef(cartId).delete();
  return toCart(cartId, []);
});
