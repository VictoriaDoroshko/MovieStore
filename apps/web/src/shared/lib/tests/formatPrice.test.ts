import { describe, expect, it } from "vitest";
import { formatPrice } from "@/shared/lib/formatPrice";

describe("formatPrice", () => {
  it("puts the symbol first and uses a dot in English", () => {
    expect(formatPrice("en", 14.99)).toBe("$14.99");
  });

  it.each(["uk", "sk"])(
    "puts the symbol last and uses a comma in %s",
    (locale) => {
      // Intl separates the symbol with a non-breaking space, which \s matches.
      expect(formatPrice(locale, 14.99)).toMatch(/^14,99\s\$$/);
    },
  );
});
