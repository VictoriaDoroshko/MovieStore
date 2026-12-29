/** en: "$14.99", uk and sk: "14,99 $". */
export function formatPrice(
  locale: string,
  amount: number,
  currency = "USD",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  }).format(amount);
}
