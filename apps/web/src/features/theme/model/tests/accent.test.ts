import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ACCENT_INIT_SCRIPT,
  ACCENT_STORAGE_KEY,
} from "@/features/theme/model/accent";
import { useAccent } from "@/features/theme/model/useAccent";

const runInitScript = () => new Function(ACCENT_INIT_SCRIPT)();

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.accent;
});

describe("ACCENT_INIT_SCRIPT", () => {
  it("applies the saved accent", () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, "amber");
    runInitScript();
    expect(document.documentElement.dataset.accent).toBe("amber");
  });

  it("ignores an unknown value", () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, "<script>");
    runInitScript();
    expect(document.documentElement.dataset.accent).toBeUndefined();
  });
});

describe("useAccent", () => {
  it("starts with blue, then applies and saves the choice", () => {
    const { result } = renderHook(useAccent);
    expect(result.current.accent).toBe("blue");

    act(() => result.current.setAccent("red"));

    expect(result.current.accent).toBe("red");
    expect(document.documentElement.dataset.accent).toBe("red");
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe("red");
  });
});
