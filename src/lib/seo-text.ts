/**
 * `{price}` in an SEO title or description stands for the product's current
 * lowest unit price. The storefront has the same helper; change both.
 */
const PRICE_TOKEN = /\{price\}/gi;

/** Null when the text needs a price and there is none. */
export function fillPriceToken(
  text: string | null | undefined,
  price: string | null
): string | null {
  if (!text?.trim()) return null;
  if (text.search(PRICE_TOKEN) === -1) return text;
  return price ? text.replace(PRICE_TOKEN, () => price) : null;
}

/** "৳200", "Tk. 200", "BDT 1,200", "200 taka" and "200/-". */
const TYPED_PRICE =
  /(?:৳|\b(?:tk|taka|bdt)\b\.?)\s*[\d০-৯]|[\d০-৯][\d০-৯,.]*\s*(?:৳|\/-|(?:tk|taka|bdt)\b)/i;

/** A typed amount goes out of date the next time the price changes. */
export const hasTypedPrice = (text: string | null | undefined) =>
  Boolean(text && TYPED_PRICE.test(text));
