import { describe, expect, it } from "vitest";
import {
  closeDrawer,
  openDrawer,
  selectIsCartDrawerOpen,
} from "@/features/cart";
import { makeStore } from "@/app/store/store";

describe("makeStore", () => {
  it("opens and closes the cart drawer", () => {
    const store = makeStore();
    expect(selectIsCartDrawerOpen(store.getState())).toBe(false);

    store.dispatch(openDrawer());
    expect(selectIsCartDrawerOpen(store.getState())).toBe(true);

    store.dispatch(closeDrawer());
    expect(selectIsCartDrawerOpen(store.getState())).toBe(false);
  });

  it("does not share state between stores", () => {
    const first = makeStore();
    first.dispatch(openDrawer());

    expect(selectIsCartDrawerOpen(makeStore().getState())).toBe(false);
  });
});
