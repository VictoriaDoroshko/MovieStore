/** Without these, "Rødby" would become "r-dby": they are not accented letters. */
const SPECIAL_LETTERS: Record<string, string> = {
  æ: "ae",
  œ: "oe",
  ø: "o",
  ß: "ss",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ı: "i",
};

/**
 * Text for a URL: `a-z`, digits and dashes only. Empty if the text has letters
 * of another alphabet, because a slug without them would be misleading.
 */
export const slugify = (text: string): string => {
  if (/(?!\p{Script=Latin})\p{L}/u.test(text)) return "";
  return text
    .toLowerCase()
    .replace(/./gu, (letter) => SPECIAL_LETTERS[letter] ?? letter)
    .normalize("NFD")
    .replace(/[\p{M}'’]/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};
