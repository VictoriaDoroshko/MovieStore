import { describe, expect, it } from "vitest";
import { priceFor } from "../price";

describe("priceFor", () => {
  it.each([
    ["not released yet", 2027, 14.99],
    ["this year", 2026, 14.99],
    ["1 year old", 2025, 14.99],
    ["2 years old", 2024, 9.99],
    ["5 years old", 2021, 9.99],
    ["6 years old", 2020, 6.99],
    ["15 years old", 2011, 6.99],
    ["16 years old", 2010, 4.99],
    ["release year unknown", null, 6.99],
  ])("%s", (_label, releaseYear, expected) => {
    expect(priceFor(releaseYear, 2026)).toBe(expected);
  });
});
