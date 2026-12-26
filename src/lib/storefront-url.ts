/**
 * The storefront's address, as it must be called.
 *
 * The bare domain redirects to www, and fetch drops the Authorization header
 * when a redirect changes host. That turned every refresh into a silent 401, so
 * any corpomerch.com value is corrected here.
 */
export const LIVE_STOREFRONT = "https://www.corpomerch.com";

export function resolveStorefrontUrl(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  try {
    const { hostname, origin } = new URL(raw.trim());
    return /^(www\.)?corpomerch\.com$/i.test(hostname)
      ? LIVE_STOREFRONT
      : origin;
  } catch {
    return null;
  }
}
