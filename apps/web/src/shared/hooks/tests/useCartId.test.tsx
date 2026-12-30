import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getOrCreateCartId, resetCartId } from "@/shared/lib/cartId";
import { useCartId } from "@/shared/hooks/useCartId";

const CartId = () => <>{useCartId() ?? "none"}</>;

describe("useCartId", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is undefined on the server", () => {
    expect(renderToString(<CartId />)).toBe("none");
  });

  it("keeps the same id between renders and visits", () => {
    const { result, rerender } = renderHook(useCartId);
    const first = result.current;
    rerender();

    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(result.current).toBe(first);
    expect(getOrCreateCartId()).toBe(first);
  });

  it("updates mounted components after a reset", () => {
    const { result } = renderHook(useCartId);
    const first = result.current;
    act(resetCartId);

    expect(result.current).not.toBe(first);
    expect(result.current).toBe(getOrCreateCartId());
  });

  it("keeps a stable id when localStorage is blocked", () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);

    const { result, rerender } = renderHook(useCartId);
    const first = result.current;
    rerender();

    expect(first).toBeDefined();
    expect(result.current).toBe(first);
  });
});
