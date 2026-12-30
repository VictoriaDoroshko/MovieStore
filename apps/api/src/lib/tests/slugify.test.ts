import { describe, expect, it } from "vitest";
import { slugify } from "../slugify";

describe("slugify", () => {
  it.each([
    ["Dune: Part Three", "dune-part-three"],
    ["Schindler's List", "schindlers-list"],
    ["WALL·E", "wall-e"],
    ["1917", "1917"],
    ["Amélie", "amelie"],
    ["Vyšší princip", "vyssi-princip"],
    ["Rødby – Straße", "rodby-strasse"],
  ])("turns %j into %j", (text, expected) => {
    expect(slugify(text)).toBe(expected);
  });

  it.each([
    "Матриця",
    "기생충",
    "千と千尋の神隠し",
    "Кіборги 2 Extra",
    "",
    "!?",
  ])("gives nothing for %j", (text) => {
    expect(slugify(text)).toBe("");
  });
});
