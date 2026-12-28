/** Keeps letters of any alphabet, so Ukrainian and Slovak titles survive. */
export const slugify = (text: string): string =>
  text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
