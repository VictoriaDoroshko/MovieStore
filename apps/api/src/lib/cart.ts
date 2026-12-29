import type { Cart, CartItem } from "../types";

/**
 * Items of a stored cart document. Carts saved by the old shop hold Firestore
 * movies in another shape; those items are dropped.
 */
export const readItems = (data?: { items?: CartItem[] }): CartItem[] =>
  (data?.items ?? []).filter(
    ({ movieId, unitPrice }) =>
      typeof movieId === "number" && typeof unitPrice === "number",
  );

/** Adds one copy and refreshes the title and price of an existing item. */
export const addOne = (
  items: CartItem[],
  snapshot: Omit<CartItem, "quantity">,
): CartItem[] => {
  const existing = items.find(({ movieId }) => movieId === snapshot.movieId);
  if (!existing) return [...items, { ...snapshot, quantity: 1 }];
  return items.map((item) =>
    item === existing ? { ...snapshot, quantity: item.quantity + 1 } : item,
  );
};

/** Removes one copy; the last copy removes the item. */
export const removeOne = (items: CartItem[], movieId: number): CartItem[] =>
  items
    .map((item) =>
      item.movieId === movieId
        ? { ...item, quantity: item.quantity - 1 }
        : item,
    )
    .filter(({ quantity }) => quantity > 0);

/** Sums in cents, because 4.99 * 5 is 24.950000000000003 in floating point. */
export const totalOf = (items: CartItem[]): number =>
  items.reduce(
    (cents, { unitPrice, quantity }) =>
      cents + Math.round(unitPrice * 100) * quantity,
    0,
  ) / 100;

export const toCart = (cartId: string, items: CartItem[]): Cart => ({
  cartId,
  items,
  totalAmount: totalOf(items),
});
