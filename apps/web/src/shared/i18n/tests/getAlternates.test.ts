import { describe, expect, it } from "vitest";
import { getAlternates } from "@/shared/i18n/getAlternates";

describe("getAlternates", () => {
  it("lists every language and marks the current one as canonical", () => {
    expect(getAlternates("uk", "/movie/603-the-matrix")).toEqual({
      canonical: "/uk/movie/603-the-matrix",
      languages: {
        en: "/en/movie/603-the-matrix",
        uk: "/uk/movie/603-the-matrix",
        sk: "/sk/movie/603-the-matrix",
        "x-default": "/en/movie/603-the-matrix",
      },
    });
  });

  it("has no slash at the end of the home page", () => {
    expect(getAlternates("sk", "/").canonical).toBe("/sk");
  });
});
