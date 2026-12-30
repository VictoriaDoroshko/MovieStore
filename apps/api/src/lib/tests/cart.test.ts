import { describe, expect, it } from "vitest";
import type { CartItem } from "../../types";
import { addOne, readItems, removeOne, totalOf } from "../cart";

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  movieId: 603,
  title: "Матриця",
  posterUrl: null,
  unitPrice: 4.99,
  quantity: 1,
  ...overrides,
});

describe("cart", () => {
  it("adds a new item, then raises its quantity and refreshes the price", () => {
    const { quantity: _quantity, ...snapshot } = item();
    const once = addOne([], snapshot);
    const twice = addOne(once, { ...snapshot, unitPrice: 6.99 });

    expect(once).toEqual([item()]);
    expect(twice).toEqual([item({ quantity: 2, unitPrice: 6.99 })]);
  });

  it("removes one copy at a time and leaves other items alone", () => {
    const other = item({ movieId: 1 });
    const once = removeOne([item({ quantity: 2 }), other], 603);

    expect(once).toEqual([item(), other]);
    expect(removeOne(once, 603)).toEqual([other]);
  });

  it("sums prices without floating point noise", () => {
    expect(4.99 * 5).not.toBe(24.95);
    expect(totalOf([item({ unitPrice: 4.99, quantity: 5 })])).toBe(24.95);
    expect(totalOf([])).toBe(0);
  });

  it("drops items saved by the old shop", () => {
    const old = { id: "abc", name: "Old", price: 100, quantity: 1 };

    expect(readItems({ items: [old as never, item()] })).toEqual([item()]);
    expect(readItems(undefined)).toEqual([]);
  });
});
