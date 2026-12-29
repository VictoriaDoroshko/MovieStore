import { describe, expect, it } from "vitest";
import en from "./messages/en.json";
import sk from "./messages/sk.json";
import uk from "./messages/uk.json";

const keysOf = (messages: object, prefix = ""): string[] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === "object"
      ? keysOf(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

describe("messages", () => {
  it.each([
    ["uk", uk],
    ["sk", sk],
  ])("%s has exactly the same keys as en", (_locale, messages) => {
    expect(keysOf(messages).sort()).toEqual(keysOf(en).sort());
  });
});
