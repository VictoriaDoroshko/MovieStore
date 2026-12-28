const PRICE_TIERS = [
  { maxAge: 1, price: 14.99 },
  { maxAge: 5, price: 9.99 },
  { maxAge: 15, price: 6.99 },
];
const OLDEST_PRICE = 4.99;
const UNKNOWN_YEAR_PRICE = 6.99;

/** Demo price in USD: TMDB has no prices, so the server derives one from age. */
export const priceFor = (
  releaseYear: number | null,
  currentYear: number,
): number => {
  if (releaseYear === null) return UNKNOWN_YEAR_PRICE;
  const age = currentYear - releaseYear;
  return PRICE_TIERS.find((tier) => age <= tier.maxAge)?.price ?? OLDEST_PRICE;
};
