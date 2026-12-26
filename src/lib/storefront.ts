import "server-only";

import { resolveStorefrontUrl } from "@/lib/storefront-url";

type Refresh =
  | { paths: string[] }
  /** For what appears on every page: the category menu and contact details. */
  | { everything: true };

/**
 * Asks the storefront to rebuild cached pages. It never throws and never fails
 * a save: it returns a warning for the UI when the refresh did not happen.
 */
export async function notifyStorefront(
  refresh: Refresh
): Promise<string | undefined> {
  const url = resolveStorefrontUrl(process.env.STOREFRONT_URL);
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) {
    return warning(
      !url
        ? "STOREFRONT_URL is missing or invalid"
        : "REVALIDATE_SECRET is missing"
    );
  }

  try {
    const response = await fetch(`${url}/api/revalidate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify(
        "paths" in refresh ? { paths: [...new Set(refresh.paths)] } : refresh
      ),
      // Following a redirect would drop the authorization header.
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return undefined;
    return warning(`the website answered ${response.status}`);
  } catch (error) {
    return warning(
      error instanceof Error && error.name === "TimeoutError"
        ? "the website did not answer in time"
        : "the website could not be reached"
    );
  }
}

function warning(reason: string): string {
  console.warn("[storefront] refresh failed:", reason);
  return `Saved, but the live site was not refreshed: ${reason}. The change should appear within an hour.`;
}
